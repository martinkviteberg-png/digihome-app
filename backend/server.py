from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Cookie
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from emergentintegrations.llm.chat import LlmChat, UserMessage
import requests
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Emergent LLM Key
EMERGENT_LLM_KEY = os.getenv("EMERGENT_LLM_KEY")

# ===== MODELS =====

class User(BaseModel):
    id: str = Field(alias="_id")
    email: str
    name: str
    picture: Optional[str] = None
    password_hash: Optional[str] = None
    google_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    class Config:
        populate_by_name = True

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str

class LoginRequest(BaseModel):
    email: str
    password: str

class Property(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    owner_id: str
    address: str
    property_type: str
    bedrooms: int
    bathrooms: int
    rent_amount: float
    photos: List[str] = []
    status: str = "vacant"  # vacant, occupied, maintenance
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    class Config:
        populate_by_name = True

class PropertyCreate(BaseModel):
    address: str
    property_type: str
    bedrooms: int
    bathrooms: int
    rent_amount: float
    photos: List[str] = []
    status: str = "vacant"

class Expense(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    property_id: str
    amount: float
    category: str
    date: datetime
    description: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    class Config:
        populate_by_name = True

class ExpenseCreate(BaseModel):
    property_id: str
    amount: float
    category: str
    date: datetime
    description: str

class Payment(BaseModel):
    property_id: str
    amount: float
    date: datetime
    tenant_name: str
    payment_method: str

class Statement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    property_id: str
    month: int
    year: int
    rent_collected: float
    expenses: List[dict] = []
    balance: float
    payments: List[dict] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    class Config:
        populate_by_name = True

class StatementCreate(BaseModel):
    property_id: str
    month: int
    year: int
    rent_collected: float
    expenses: List[dict] = []
    balance: float
    payments: List[dict] = []

class AIAssistantRequest(BaseModel):
    message: str
    context: Optional[dict] = None

class DashboardStats(BaseModel):
    total_properties: int
    occupied_properties: int
    vacant_properties: int
    total_rent_collected: float
    total_expenses: float
    net_income: float
    occupancy_rate: float

# ===== AUTH HELPERS =====

async def get_current_user(request: Request) -> Optional[User]:
    # Check session_token from cookie first, then Authorization header
    session_token = request.cookies.get("session_token")
    
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.replace("Bearer ", "")
    
    if not session_token:
        return None
    
    # Find session
    session = await db.user_sessions.find_one({"session_token": session_token})
    if not session:
        return None
    
    # Check expiry
    expires_at = session["expires_at"]
    if isinstance(expires_at, datetime) and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    # Get user
    user_doc = await db.users.find_one({"_id": session["user_id"]})
    if not user_doc:
        return None
    
    user_doc["id"] = user_doc.pop("_id")
    return User(**user_doc)

async def create_session(user_id: str) -> str:
    session_token = str(uuid.uuid4())
    session = UserSession(
        user_id=user_id,
        session_token=session_token,
        expires_at=datetime.now(timezone.utc) + timedelta(days=7)
    )
    await db.user_sessions.insert_one(session.dict())
    return session_token

# ===== AUTH ROUTES =====

@api_router.post("/auth/register")
async def register(data: RegisterRequest):
    # Check if user exists
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    user = {
        "_id": user_id,
        "email": data.email,
        "name": data.name,
        "password_hash": pwd_context.hash(data.password),
        "created_at": datetime.now(timezone.utc)
    }
    await db.users.insert_one(user)
    
    # Create session
    session_token = await create_session(user_id)
    
    return {
        "user": {"id": user_id, "email": data.email, "name": data.name},
        "session_token": session_token
    }

@api_router.post("/auth/login")
async def login(data: LoginRequest):
    # Find user
    user = await db.users.find_one({"email": data.email})
    if not user or not user.get("password_hash"):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not pwd_context.verify(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create session
    session_token = await create_session(user["_id"])
    
    return {
        "user": {"id": user["_id"], "email": user["email"], "name": user["name"]},
        "session_token": session_token
    }

@api_router.get("/auth/session")
async def get_session_data(request: Request):
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    # Call Emergent auth service
    response = requests.get(
        "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
        headers={"X-Session-ID": session_id}
    )
    
    if response.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    data = response.json()
    
    # Check if user exists, create if not
    user = await db.users.find_one({"email": data["email"]})
    if not user:
        user_id = str(uuid.uuid4())
        user = {
            "_id": user_id,
            "email": data["email"],
            "name": data["name"],
            "picture": data.get("picture"),
            "google_id": data["id"],
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(user)
    else:
        user_id = user["_id"]
    
    # Create our session
    session_token = await create_session(user_id)
    
    return {
        "user": {"id": user_id, "email": data["email"], "name": data["name"], "picture": data.get("picture")},
        "session_token": session_token
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
        "created_at": user.created_at
    }

@api_router.post("/auth/logout")
async def logout(request: Request):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    return {"message": "Logged out"}

# ===== PROPERTY ROUTES =====

@api_router.post("/properties")
async def create_property(data: PropertyCreate, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    property_id = str(uuid.uuid4())
    property_data = data.dict()
    property_data["_id"] = property_id
    property_data["owner_id"] = user.id
    property_data["created_at"] = datetime.now(timezone.utc)
    
    await db.properties.insert_one(property_data)
    property_data["id"] = property_data.pop("_id")
    return property_data

@api_router.get("/properties")
async def get_properties(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    properties = await db.properties.find({"owner_id": user.id}).to_list(100)
    for prop in properties:
        prop["id"] = prop.pop("_id")
    return properties

@api_router.get("/properties/{property_id}")
async def get_property(property_id: str, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    prop = await db.properties.find_one({"_id": property_id, "owner_id": user.id})
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    
    prop["id"] = prop.pop("_id")
    return prop

@api_router.put("/properties/{property_id}")
async def update_property(property_id: str, data: PropertyCreate, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    result = await db.properties.update_one(
        {"_id": property_id, "owner_id": user.id},
        {"$set": data.dict()}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Property not found")
    
    return {"message": "Property updated"}

@api_router.delete("/properties/{property_id}")
async def delete_property(property_id: str, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    result = await db.properties.delete_one({"_id": property_id, "owner_id": user.id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Property not found")
    
    return {"message": "Property deleted"}

# ===== EXPENSE ROUTES =====

@api_router.post("/expenses")
async def create_expense(data: ExpenseCreate, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Verify property ownership
    prop = await db.properties.find_one({"_id": data.property_id, "owner_id": user.id})
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    
    expense_id = str(uuid.uuid4())
    expense_data = data.dict()
    expense_data["_id"] = expense_id
    expense_data["created_at"] = datetime.now(timezone.utc)
    
    await db.expenses.insert_one(expense_data)
    expense_data["id"] = expense_data.pop("_id")
    return expense_data

@api_router.get("/expenses")
async def get_expenses(property_id: Optional[str] = None, request: Request = None):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get all properties owned by user
    user_properties = await db.properties.find({"owner_id": user.id}).to_list(100)
    property_ids = [prop["_id"] for prop in user_properties]
    
    query = {"property_id": {"$in": property_ids}}
    if property_id:
        query = {"property_id": property_id}
    
    expenses = await db.expenses.find(query).to_list(1000)
    for expense in expenses:
        expense["id"] = expense.pop("_id")
    return expenses

# ===== STATEMENT ROUTES =====

@api_router.post("/statements")
async def create_statement(data: StatementCreate, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Verify property ownership
    prop = await db.properties.find_one({"_id": data.property_id, "owner_id": user.id})
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    
    statement_id = str(uuid.uuid4())
    statement_data = data.dict()
    statement_data["_id"] = statement_id
    statement_data["created_at"] = datetime.now(timezone.utc)
    
    await db.statements.insert_one(statement_data)
    statement_data["id"] = statement_data.pop("_id")
    return statement_data

@api_router.post("/statements/generate-sample")
async def generate_sample_statement(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get user's first property or create sample
    properties = await db.properties.find({"owner_id": user.id}).to_list(1)
    if not properties:
        raise HTTPException(status_code=404, detail="No properties found. Please add a property first.")
    
    property_data = properties[0]
    
    # FIRST: Clear all existing statements and expenses for this property to start fresh
    await db.statements.delete_many({"property_id": property_data["_id"]})
    await db.expenses.delete_many({"property_id": property_data["_id"]})
    
    current_month = datetime.now().month
    current_year = datetime.now().year
    
    # Generate statements for last 6 months to populate dashboard trends
    statements_created = []
    
    # Start from current month (i=0) and go back
    for i in range(6):
        # Calculate month/year - i=0 is current month
        if current_month - i <= 0:
            month = (current_month - i + 12)
            year = current_year - 1
        else:
            month = current_month - i
            year = current_year
        
        # Vary the data for each month (better for more recent months)
        nightly_rate = property_data.get("rent_amount", 180) + ((5 - i) * 10)  # Higher for recent months
        nights_booked = 20 + ((5 - i) * 1)  # More bookings for recent months
        total_booking_revenue = nightly_rate * nights_booked
        
        platform_fee = total_booking_revenue * 0.10  # Reduced to 10%
        management_fee = total_booking_revenue * 0.15  # Reduced to 15%
        
        # Reduced expenses to ensure positive net income
        base_cleaning = 280 + (i * 5)
        base_utilities = 140 + (i * 3)
        
        expenses = [
            {
                "category": "Property Management Fee",
                "amount": management_fee,
                "description": f"15% management fee ({nights_booked} nights managed)"
            },
            {
                "category": "Platform Fees",
                "amount": platform_fee,
                "description": "Airbnb/VRBO service fees (10%)"
            },
            {
                "category": "Cleaning",
                "amount": base_cleaning,
                "description": f"Professional cleaning between guests ({nights_booked // 3} turnovers)"
            },
            {
                "category": "Linens & Supplies",
                "amount": 85 + (i * 3),
                "description": "Fresh linens, toiletries, kitchen supplies"
            },
            {
                "category": "Maintenance",
                "amount": 120 + (i * 5),
                "description": "AC filter, light bulbs, minor repairs"
            },
            {
                "category": "Utilities",
                "amount": base_utilities,
                "description": "Electric, water, internet, gas"
            },
            {
                "category": "Amenities",
                "amount": 60 + (i * 3),
                "description": "Coffee, snacks, welcome basket"
            }
        ]
        
        # Add occasional one-time expenses (less frequent)
        if i == 3:
            expenses.append({
                "category": "Repairs",
                "amount": 280,
                "description": "Plumbing repair - minor leak fix"
            })
        
        total_expenses = sum([e["amount"] for e in expenses])
        net_to_owner = total_booking_revenue - total_expenses
        
        # Generate varied payment records
        payments = []
        guests = [
            ("Sarah & Mike Johnson", "Airbnb"),
            ("Emily Rodriguez", "VRBO"),
            ("David & Lisa Chen", "Airbnb"),
            ("Marcus Williams", "Direct Booking"),
            ("Jennifer Taylor", "Airbnb"),
            ("Robert Anderson", "VRBO"),
            ("Maria Garcia", "Airbnb"),
        ]
        
        nights_remaining = nights_booked
        payment_index = 0
        while nights_remaining > 0 and payment_index < len(guests):
            stay_nights = min(nights_remaining, 3 + (payment_index % 3))
            guest_name, platform = guests[payment_index]
            
            payments.append({
                "tenant_name": guest_name,
                "amount": nightly_rate * stay_nights,
                "date": (datetime.now() - timedelta(days=(i * 30) + (payment_index * 5))).isoformat(),
                "payment_method": platform,
                "nights": stay_nights,
                "check_in": (datetime.now() - timedelta(days=(i * 30) + (payment_index * 5))).strftime("%Y-%m-%d"),
                "check_out": (datetime.now() - timedelta(days=(i * 30) + (payment_index * 5) - stay_nights)).strftime("%Y-%m-%d"),
                "status": "completed"
            })
            
            nights_remaining -= stay_nights
            payment_index += 1
        
        # Scheduled repairs (only for current month)
        scheduled_repairs = []
        if i == 0:  # Current month
            today = datetime.now()
            scheduled_repairs = [
                {
                    "description": "Deep clean and HVAC maintenance",
                    "scheduled_date": (today + timedelta(days=3)).strftime("%Y-%m-%d"),
                    "estimated_cost": 250.00,
                    "vendor": "CleanPro Services",
                    "status": "scheduled",
                    "notes": "Between guest checkouts"
                },
                {
                    "description": "Kitchen faucet replacement",
                    "scheduled_date": (today + timedelta(days=4)).strftime("%Y-%m-%d"),
                    "estimated_cost": 180.00,
                    "vendor": "Quick Fix Plumbing",
                    "status": "scheduled",
                    "notes": "Repair window before next guest arrival"
                },
            ]
        
        statement_id = str(uuid.uuid4())
        statement_data = {
            "_id": statement_id,
            "property_id": property_data["_id"],
            "property_address": property_data.get("address", "Sample Property"),
            "month": month,
            "year": year,
            "nightly_rate": nightly_rate,
            "nights_booked": nights_booked,
            "occupancy_rate": round((nights_booked / 30) * 100, 1),
            "rent_collected": total_booking_revenue,
            "total_revenue": total_booking_revenue,
            "total_expenses": total_expenses,
            "management_fee": management_fee,
            "platform_fee": platform_fee,
            "expenses": expenses,
            "balance": net_to_owner,
            "net_to_owner": net_to_owner,
            "payments": payments,
            "scheduled_repairs": scheduled_repairs,
            "rental_type": "short_term",
            "created_at": datetime.now(timezone.utc)
        }
        
        # Check if statement already exists for this month/year/property
        existing = await db.statements.find_one({
            "property_id": property_data["_id"],
            "month": month,
            "year": year
        })
        
        if not existing:
            await db.statements.insert_one(statement_data)
            statements_created.append(f"{month}/{year}")
        
        # Also create corresponding expenses
        for expense in expenses[:3]:  # Add first 3 expenses as separate expense records
            expense_id = str(uuid.uuid4())
            expense_record = {
                "_id": expense_id,
                "property_id": property_data["_id"],
                "amount": expense["amount"],
                "category": expense["category"],
                "date": datetime(year, month, 15),
                "description": expense["description"],
                "created_at": datetime.now(timezone.utc)
            }
            
            # Check if similar expense already exists
            existing_expense = await db.expenses.find_one({
                "property_id": property_data["_id"],
                "category": expense["category"],
                "date": datetime(year, month, 15)
            })
            
            if not existing_expense:
                await db.expenses.insert_one(expense_record)
    
    return {
        "message": "Sample data generated successfully",
        "statements_created": statements_created,
        "note": "Generated 6 months of historical data for dashboard trends"
    }

@api_router.get("/statements")
async def get_statements(property_id: Optional[str] = None, request: Request = None):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get all properties owned by user
    user_properties = await db.properties.find({"owner_id": user.id}).to_list(100)
    property_ids = [prop["_id"] for prop in user_properties]
    
    query = {"property_id": {"$in": property_ids}}
    if property_id:
        query = {"property_id": property_id}
    
    statements = await db.statements.find(query).sort("year", -1).sort("month", -1).to_list(1000)
    for statement in statements:
        statement["id"] = statement.pop("_id")
    return statements

# ===== DASHBOARD ROUTES =====

@api_router.get("/dashboard/stats")
async def get_dashboard_stats(request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Get all user properties
    properties = await db.properties.find({"owner_id": user.id}).to_list(100)
    property_ids = [prop["_id"] for prop in properties]
    
    total_properties = len(properties)
    occupied_properties = len([p for p in properties if p["status"] == "occupied"])
    vacant_properties = len([p for p in properties if p["status"] == "vacant"])
    
    # Get statements for current and past months (for trends)
    current_month = datetime.now().month
    current_year = datetime.now().year
    
    # Get statements for the last 6 months
    statements = await db.statements.find({
        "property_id": {"$in": property_ids}
    }).sort("year", -1).sort("month", -1).to_list(1000)
    
    # Calculate current month stats
    current_statements = [s for s in statements if s["month"] == current_month and s["year"] == current_year]
    
    total_rent_collected = sum([s.get("rent_collected", 0) for s in current_statements])
    total_revenue = sum([s.get("total_revenue", s.get("rent_collected", 0)) for s in current_statements])
    
    # Get expenses ONLY from current month statements (not from expenses table to avoid duplication)
    total_expenses = 0
    for stmt in current_statements:
        total_expenses += sum([e["amount"] for e in stmt.get("expenses", [])])
    
    net_income = total_revenue - total_expenses
    occupancy_rate = (occupied_properties / total_properties * 100) if total_properties > 0 else 0
    
    # Short-term rental specific metrics
    # Calculate Average Occupancy Rate from statements
    total_nights_possible = total_properties * 30  # 30 days per month
    total_nights_booked = sum([s.get("nights_booked", 0) for s in current_statements])
    avg_occupancy_rate = (total_nights_booked / total_nights_possible * 100) if total_nights_possible > 0 else 0
    
    # Calculate ADR (Average Daily Rate) - use weighted average by nights
    total_revenue_for_adr = sum([s.get("nightly_rate", 0) * s.get("nights_booked", 0) for s in current_statements if s.get("nightly_rate")])
    total_nights_for_adr = sum([s.get("nights_booked", 0) for s in current_statements if s.get("nightly_rate")])
    adr = (total_revenue_for_adr / total_nights_for_adr) if total_nights_for_adr > 0 else 0
    
    # Revenue trend for last 6 months
    revenue_trend = []
    for i in range(5, -1, -1):
        month = (current_month - i - 1) % 12 + 1
        year = current_year if current_month > i else current_year - 1
        
        month_statements = [s for s in statements if s["month"] == month and s["year"] == year]
        month_revenue = sum([s.get("total_revenue", s.get("rent_collected", 0)) for s in month_statements])
        month_nights = sum([s.get("nights_booked", 0) for s in month_statements])
        month_occupancy = (month_nights / (total_properties * 30) * 100) if total_properties > 0 else 0
        
        revenue_trend.append({
            "month": month,
            "year": year,
            "revenue": month_revenue,
            "nights_booked": month_nights,
            "occupancy_rate": round(month_occupancy, 1)
        })
    
    return {
        "total_properties": total_properties,
        "occupied_properties": occupied_properties,
        "vacant_properties": vacant_properties,
        "total_rent_collected": total_rent_collected,
        "total_revenue": total_revenue,
        "total_expenses": total_expenses,
        "net_income": net_income,
        "occupancy_rate": occupancy_rate,
        "avg_occupancy_rate": round(avg_occupancy_rate, 1),
        "adr": round(adr, 2),
        "total_nights_booked": total_nights_booked,
        "revenue_trend": revenue_trend
    }

# ===== AI ASSISTANT ROUTES =====

@api_router.post("/ai/assistant")
async def ai_assistant(data: AIAssistantRequest, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Create system message for property onboarding assistant
    system_message = """
    You are a helpful property management assistant for DigiHome. 
    Help users with property onboarding by:
    - Answering questions about property details
    - Suggesting typical values for bedrooms, bathrooms, rent amounts
    - Explaining property types (apartment, house, condo, etc.)
    - Providing tips on property management
    Keep responses brief, friendly, and helpful.
    """
    
    # Initialize LLM chat
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"user_{user.id}_assistant",
        system_message=system_message
    ).with_model("openai", "gpt-4o-mini")
    
    # Create user message
    user_message = UserMessage(text=data.message)
    
    # Get response
    response = await chat.send_message(user_message)
    
    return {"response": response}

@api_router.post("/ai/chat-assistant")
async def ai_chat_assistant(data: AIAssistantRequest, request: Request):
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Extract context
    context = data.context or {}
    
    # Extract guest check-ins and repairs from statements
    today_str = datetime.now().strftime("%Y-%m-%d")
    checking_in_today = []
    upcoming_repairs = []
    
    for statement in context.get('statements', []):
        for payment in statement.get('payments', []):
            if payment.get('check_in') == today_str:
                checking_in_today.append({
                    'guest': payment.get('tenant_name'),
                    'amount': payment.get('amount'),
                    'nights': payment.get('nights'),
                    'check_out': payment.get('check_out'),
                    'platform': payment.get('payment_method'),
                    'property': statement.get('property_address', 'Unknown property')
                })
        
        for repair in statement.get('scheduled_repairs', []):
            upcoming_repairs.append({
                'description': repair.get('description'),
                'date': repair.get('scheduled_date'),
                'cost': repair.get('estimated_cost'),
                'vendor': repair.get('vendor'),
                'notes': repair.get('notes')
            })
    
    # Build detailed context string
    context_str = f"""
    You are an intelligent property management assistant for DigiHome, a short-term rental platform.
    You have access to the following data about the user's portfolio:
    
    PROPERTIES: {len(context.get('properties', []))} total properties
    {chr(10).join([f"- {p.get('address', 'Unknown')}: {p.get('property_type', 'N/A')}, {p.get('bedrooms', 0)} beds, Status: {p.get('status', 'N/A')}" for p in context.get('properties', [])[:5]])}
    
    DASHBOARD STATS:
    - Total Properties: {context.get('stats', {}).get('total_properties', 0)}
    - Occupied: {context.get('stats', {}).get('occupied_properties', 0)}
    - Vacant: {context.get('stats', {}).get('vacant_properties', 0)}
    - Average Occupancy Rate: {context.get('stats', {}).get('avg_occupancy_rate', 0)}%
    - ADR (Average Daily Rate): ${context.get('stats', {}).get('adr', 0)}
    - Total Revenue: ${context.get('stats', {}).get('total_revenue', 0)}
    - Total Expenses: ${context.get('stats', {}).get('total_expenses', 0)}
    - Net Income: ${context.get('stats', {}).get('net_income', 0)}
    - Nights Booked: {context.get('stats', {}).get('total_nights_booked', 0)}
    
    GUESTS CHECKING IN TODAY ({today_str}):
    {chr(10).join([f"- {g['guest']} at {g['property']}: ${g['amount']} for {g['nights']} nights (via {g['platform']}), checking out {g['check_out']}" for g in checking_in_today]) if checking_in_today else "No guests checking in today"}
    
    SCHEDULED REPAIRS/MAINTENANCE:
    {chr(10).join([f"- {r['date']}: {r['description']} (${r['cost']}) - {r['vendor']} | {r.get('notes', '')}" for r in upcoming_repairs[:5]]) if upcoming_repairs else "No repairs scheduled"}
    
    RECENT EXPENSES (Maintenance & Repairs):
    {chr(10).join([f"- ${e.get('amount', 0)}: {e.get('category', 'N/A')} - {e.get('description', 'N/A')}" for e in context.get('expenses', [])[:10]])}
    
    RECENT STATEMENTS:
    {chr(10).join([f"- {s.get('month', 0)}/{s.get('year', 0)}: Revenue ${s.get('rent_collected', 0)}, Expenses ${s.get('total_expenses', 0)}, Net ${s.get('balance', 0)}" for s in context.get('statements', [])[:5]])}
    
    Answer the user's questions based on this data. Be conversational, helpful, and provide specific insights.
    When discussing guests checking in today, mention their names, booking amounts, and length of stay.
    When discussing repairs, mention what's scheduled, when, and the estimated cost.
    If asked about trends, compare current data with historical data if available.
    Format numbers with commas and currency symbols for readability.
    Keep responses concise but informative - aim for 2-3 paragraphs maximum.
    """
    
    # Initialize LLM chat
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"user_{user.id}_chat_assistant",
        system_message=context_str
    ).with_model("openai", "gpt-4o-mini")
    
    # Create user message
    user_message = UserMessage(text=data.message)
    
    # Get response
    response = await chat.send_message(user_message)
    
    return {"response": response}

# Mount static files for web dashboard BEFORE router to avoid conflicts
dashboard_path = ROOT_DIR / "dashboard-static"
if dashboard_path.exists():
    app.mount("/web-ui", StaticFiles(directory=str(dashboard_path), html=True), name="dashboard")
    logger.info(f"Web dashboard mounted at /web-ui")

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


# Mount static files for web dashboard at /api/web-ui
dashboard_path = ROOT_DIR / "dashboard-static"
if dashboard_path.exists():
    app.mount("/api/web-ui", StaticFiles(directory=str(dashboard_path), html=True), name="dashboard")
    logger.info(f"Web dashboard mounted at /api/web-ui")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()