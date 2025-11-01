#!/usr/bin/env python3
"""
DigiHome Property Management Backend API Test Suite
Tests all backend endpoints with proper authentication flow
"""

import requests
import json
import base64
from datetime import datetime, timezone
import uuid

# Configuration
BASE_URL = "https://rental-ai-portal.preview.emergentagent.com/api"
session_token = None

def log_test(test_name, status, details=""):
    """Log test results"""
    status_symbol = "✅" if status == "PASS" else "❌"
    print(f"{status_symbol} {test_name}")
    if details:
        print(f"   {details}")
    print()

def make_request(method, endpoint, data=None, auth_required=True):
    """Make HTTP request with proper headers"""
    url = f"{BASE_URL}{endpoint}"
    headers = {"Content-Type": "application/json"}
    
    if auth_required and session_token:
        headers["Authorization"] = f"Bearer {session_token}"
    
    try:
        if method == "GET":
            response = requests.get(url, headers=headers)
        elif method == "POST":
            response = requests.post(url, headers=headers, json=data)
        elif method == "PUT":
            response = requests.put(url, headers=headers, json=data)
        elif method == "DELETE":
            response = requests.delete(url, headers=headers)
        
        return response
    except Exception as e:
        print(f"Request failed: {e}")
        return None

def generate_base64_image():
    """Generate a simple base64 encoded image for testing"""
    # Simple 1x1 pixel PNG in base64
    return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="

def test_auth_register():
    """Test user registration"""
    global session_token
    
    test_data = {
        "email": f"testuser_{uuid.uuid4().hex[:8]}@digihome.com",
        "password": "SecurePass123!",
        "name": "John Property Manager"
    }
    
    response = make_request("POST", "/auth/register", test_data, auth_required=False)
    
    if response and response.status_code == 200:
        data = response.json()
        if "session_token" in data and "user" in data:
            session_token = data["session_token"]
            log_test("Auth Registration", "PASS", f"User created: {data['user']['email']}")
            return True
        else:
            log_test("Auth Registration", "FAIL", "Missing session_token or user in response")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Auth Registration", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_auth_login():
    """Test user login with existing credentials"""
    # First register a user for login test
    test_email = f"logintest_{uuid.uuid4().hex[:8]}@digihome.com"
    register_data = {
        "email": test_email,
        "password": "LoginPass123!",
        "name": "Login Test User"
    }
    
    # Register user
    register_response = make_request("POST", "/auth/register", register_data, auth_required=False)
    if not register_response or register_response.status_code != 200:
        log_test("Auth Login (Setup)", "FAIL", "Could not create test user for login")
        return False
    
    # Now test login
    login_data = {
        "email": test_email,
        "password": "LoginPass123!"
    }
    
    response = make_request("POST", "/auth/login", login_data, auth_required=False)
    
    if response and response.status_code == 200:
        data = response.json()
        if "session_token" in data and "user" in data:
            log_test("Auth Login", "PASS", f"Login successful for: {data['user']['email']}")
            return True
        else:
            log_test("Auth Login", "FAIL", "Missing session_token or user in response")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Auth Login", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_auth_me():
    """Test getting current user info"""
    if not session_token:
        log_test("Auth Me", "FAIL", "No session token available")
        return False
    
    response = make_request("GET", "/auth/me")
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data and "email" in data:
            log_test("Auth Me", "PASS", f"User info retrieved: {data['email']}")
            return True
        else:
            log_test("Auth Me", "FAIL", "Missing user data in response")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Auth Me", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_auth_logout():
    """Test user logout"""
    if not session_token:
        log_test("Auth Logout", "FAIL", "No session token available")
        return False
    
    response = make_request("POST", "/auth/logout")
    
    if response and response.status_code == 200:
        log_test("Auth Logout", "PASS", "Logout successful")
        return True
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Auth Logout", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_properties_create():
    """Test creating properties"""
    if not session_token:
        log_test("Properties Create", "FAIL", "No session token available")
        return False, []
    
    properties_created = []
    
    # Create property 1 - Vacant apartment
    property1_data = {
        "address": "123 Main Street, Apt 4B, New York, NY 10001",
        "property_type": "apartment",
        "bedrooms": 2,
        "bathrooms": 1,
        "rent_amount": 2500.00,
        "photos": [generate_base64_image()],
        "status": "vacant"
    }
    
    response = make_request("POST", "/properties", property1_data)
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data:
            properties_created.append(data["id"])
            log_test("Properties Create (Property 1)", "PASS", f"Vacant apartment created: {data['address']}")
        else:
            log_test("Properties Create (Property 1)", "FAIL", "Missing property ID in response")
            return False, []
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Create (Property 1)", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False, []
    
    # Create property 2 - Occupied house
    property2_data = {
        "address": "456 Oak Avenue, Springfield, IL 62701",
        "property_type": "house",
        "bedrooms": 3,
        "bathrooms": 2,
        "rent_amount": 1800.00,
        "photos": [generate_base64_image(), generate_base64_image()],
        "status": "occupied"
    }
    
    response = make_request("POST", "/properties", property2_data)
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data:
            properties_created.append(data["id"])
            log_test("Properties Create (Property 2)", "PASS", f"Occupied house created: {data['address']}")
        else:
            log_test("Properties Create (Property 2)", "FAIL", "Missing property ID in response")
            return False, properties_created
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Create (Property 2)", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False, properties_created
    
    # Create property 3 - Condo under maintenance
    property3_data = {
        "address": "789 Pine Street, Unit 12, Seattle, WA 98101",
        "property_type": "condo",
        "bedrooms": 1,
        "bathrooms": 1,
        "rent_amount": 2200.00,
        "photos": [],
        "status": "maintenance"
    }
    
    response = make_request("POST", "/properties", property3_data)
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data:
            properties_created.append(data["id"])
            log_test("Properties Create (Property 3)", "PASS", f"Maintenance condo created: {data['address']}")
        else:
            log_test("Properties Create (Property 3)", "FAIL", "Missing property ID in response")
            return False, properties_created
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Create (Property 3)", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False, properties_created
    
    return True, properties_created

def test_properties_get_all():
    """Test getting all properties"""
    if not session_token:
        log_test("Properties Get All", "FAIL", "No session token available")
        return False
    
    response = make_request("GET", "/properties")
    
    if response and response.status_code == 200:
        data = response.json()
        if isinstance(data, list):
            log_test("Properties Get All", "PASS", f"Retrieved {len(data)} properties")
            return True
        else:
            log_test("Properties Get All", "FAIL", "Response is not a list")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Get All", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_properties_get_single(property_id):
    """Test getting a single property"""
    if not session_token:
        log_test("Properties Get Single", "FAIL", "No session token available")
        return False
    
    response = make_request("GET", f"/properties/{property_id}")
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data and data["id"] == property_id:
            log_test("Properties Get Single", "PASS", f"Retrieved property: {data['address']}")
            return True
        else:
            log_test("Properties Get Single", "FAIL", "Property ID mismatch or missing")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Get Single", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_properties_update(property_id):
    """Test updating a property"""
    if not session_token:
        log_test("Properties Update", "FAIL", "No session token available")
        return False
    
    update_data = {
        "address": "123 Main Street, Apt 4B, New York, NY 10001 (Updated)",
        "property_type": "apartment",
        "bedrooms": 2,
        "bathrooms": 2,  # Updated from 1 to 2
        "rent_amount": 2700.00,  # Updated rent
        "photos": [generate_base64_image()],
        "status": "occupied"  # Updated from vacant to occupied
    }
    
    response = make_request("PUT", f"/properties/{property_id}", update_data)
    
    if response and response.status_code == 200:
        log_test("Properties Update", "PASS", "Property updated successfully")
        return True
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Update", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_properties_delete(property_id):
    """Test deleting a property"""
    if not session_token:
        log_test("Properties Delete", "FAIL", "No session token available")
        return False
    
    response = make_request("DELETE", f"/properties/{property_id}")
    
    if response and response.status_code == 200:
        log_test("Properties Delete", "PASS", "Property deleted successfully")
        return True
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Properties Delete", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_ai_assistant():
    """Test AI assistant endpoint"""
    if not session_token:
        log_test("AI Assistant", "FAIL", "No session token available")
        return False
    
    test_message = {
        "message": "What's a fair rent for a 2-bedroom apartment in downtown area?",
        "context": {"property_type": "apartment", "bedrooms": 2}
    }
    
    response = make_request("POST", "/ai/assistant", test_message)
    
    if response and response.status_code == 200:
        data = response.json()
        if "response" in data and data["response"]:
            log_test("AI Assistant", "PASS", f"AI response received: {data['response'][:100]}...")
            return True
        else:
            log_test("AI Assistant", "FAIL", "No response from AI assistant")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("AI Assistant", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_expenses_create(property_ids):
    """Test creating expenses"""
    if not session_token or not property_ids:
        log_test("Expenses Create", "FAIL", "No session token or property IDs available")
        return False, []
    
    expenses_created = []
    
    # Create expense 1 - Maintenance
    expense1_data = {
        "property_id": property_ids[0],
        "amount": 150.00,
        "category": "maintenance",
        "date": datetime.now(timezone.utc).isoformat(),
        "description": "Plumbing repair - kitchen sink"
    }
    
    response = make_request("POST", "/expenses", expense1_data)
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data:
            expenses_created.append(data["id"])
            log_test("Expenses Create (Expense 1)", "PASS", f"Maintenance expense created: ${data['amount']}")
        else:
            log_test("Expenses Create (Expense 1)", "FAIL", "Missing expense ID in response")
            return False, []
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Expenses Create (Expense 1)", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False, []
    
    # Create expense 2 - Utilities
    if len(property_ids) > 1:
        expense2_data = {
            "property_id": property_ids[1],
            "amount": 85.50,
            "category": "utilities",
            "date": datetime.now(timezone.utc).isoformat(),
            "description": "Electric bill - March 2024"
        }
        
        response = make_request("POST", "/expenses", expense2_data)
        
        if response and response.status_code == 200:
            data = response.json()
            if "id" in data:
                expenses_created.append(data["id"])
                log_test("Expenses Create (Expense 2)", "PASS", f"Utilities expense created: ${data['amount']}")
            else:
                log_test("Expenses Create (Expense 2)", "FAIL", "Missing expense ID in response")
                return False, expenses_created
        else:
            status_code = response.status_code if response else "No response"
            error_msg = response.text if response else "Request failed"
            log_test("Expenses Create (Expense 2)", "FAIL", f"Status: {status_code}, Error: {error_msg}")
            return False, expenses_created
    
    return True, expenses_created

def test_expenses_get_all():
    """Test getting all expenses"""
    if not session_token:
        log_test("Expenses Get All", "FAIL", "No session token available")
        return False
    
    response = make_request("GET", "/expenses")
    
    if response and response.status_code == 200:
        data = response.json()
        if isinstance(data, list):
            log_test("Expenses Get All", "PASS", f"Retrieved {len(data)} expenses")
            return True
        else:
            log_test("Expenses Get All", "FAIL", "Response is not a list")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Expenses Get All", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_statements_create(property_ids):
    """Test creating statements"""
    if not session_token or not property_ids:
        log_test("Statements Create", "FAIL", "No session token or property IDs available")
        return False, []
    
    statements_created = []
    
    # Create statement 1
    statement1_data = {
        "property_id": property_ids[0],
        "month": 3,
        "year": 2024,
        "rent_collected": 2500.00,
        "expenses": [
            {"category": "maintenance", "amount": 150.00, "description": "Plumbing repair"}
        ],
        "balance": 2350.00,
        "payments": [
            {"amount": 2500.00, "date": "2024-03-01", "tenant_name": "John Doe", "payment_method": "bank_transfer"}
        ]
    }
    
    response = make_request("POST", "/statements", statement1_data)
    
    if response and response.status_code == 200:
        data = response.json()
        if "id" in data:
            statements_created.append(data["id"])
            log_test("Statements Create (Statement 1)", "PASS", f"Statement created for {data['month']}/{data['year']}")
        else:
            log_test("Statements Create (Statement 1)", "FAIL", "Missing statement ID in response")
            return False, []
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Statements Create (Statement 1)", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False, []
    
    return True, statements_created

def test_statements_get_all():
    """Test getting all statements"""
    if not session_token:
        log_test("Statements Get All", "FAIL", "No session token available")
        return False
    
    response = make_request("GET", "/statements")
    
    if response and response.status_code == 200:
        data = response.json()
        if isinstance(data, list):
            log_test("Statements Get All", "PASS", f"Retrieved {len(data)} statements")
            return True
        else:
            log_test("Statements Get All", "FAIL", "Response is not a list")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Statements Get All", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def test_dashboard_stats():
    """Test getting dashboard statistics"""
    if not session_token:
        log_test("Dashboard Stats", "FAIL", "No session token available")
        return False
    
    response = make_request("GET", "/dashboard/stats")
    
    if response and response.status_code == 200:
        data = response.json()
        required_fields = ["total_properties", "occupied_properties", "vacant_properties", 
                          "total_rent_collected", "total_expenses", "net_income", "occupancy_rate"]
        
        if all(field in data for field in required_fields):
            log_test("Dashboard Stats", "PASS", f"Stats retrieved - {data['total_properties']} properties, {data['occupancy_rate']:.1f}% occupancy")
            return True
        else:
            missing_fields = [field for field in required_fields if field not in data]
            log_test("Dashboard Stats", "FAIL", f"Missing fields: {missing_fields}")
            return False
    else:
        status_code = response.status_code if response else "No response"
        error_msg = response.text if response else "Request failed"
        log_test("Dashboard Stats", "FAIL", f"Status: {status_code}, Error: {error_msg}")
        return False

def main():
    """Run all backend tests"""
    print("🏠 DigiHome Property Management Backend API Test Suite")
    print("=" * 60)
    print(f"Testing against: {BASE_URL}")
    print()
    
    # Track test results
    test_results = {}
    
    # 1. Authentication Tests
    print("🔐 AUTHENTICATION TESTS")
    print("-" * 30)
    test_results["auth_register"] = test_auth_register()
    test_results["auth_login"] = test_auth_login()
    test_results["auth_me"] = test_auth_me()
    test_results["auth_logout"] = test_auth_logout()
    
    # Re-register for subsequent tests (since we logged out)
    if not session_token:
        print("Re-registering user for remaining tests...")
        test_auth_register()
    
    # 2. Property Tests
    print("🏢 PROPERTY TESTS")
    print("-" * 20)
    properties_success, property_ids = test_properties_create()
    test_results["properties_create"] = properties_success
    test_results["properties_get_all"] = test_properties_get_all()
    
    if property_ids:
        test_results["properties_get_single"] = test_properties_get_single(property_ids[0])
        test_results["properties_update"] = test_properties_update(property_ids[0])
        # Don't delete the first property as we need it for other tests
        if len(property_ids) > 2:
            test_results["properties_delete"] = test_properties_delete(property_ids[2])
    
    # 3. AI Assistant Test
    print("🤖 AI ASSISTANT TESTS")
    print("-" * 25)
    test_results["ai_assistant"] = test_ai_assistant()
    
    # 4. Expenses Tests
    print("💰 EXPENSE TESTS")
    print("-" * 18)
    expenses_success, expense_ids = test_expenses_create(property_ids)
    test_results["expenses_create"] = expenses_success
    test_results["expenses_get_all"] = test_expenses_get_all()
    
    # 5. Statements Tests
    print("📊 STATEMENT TESTS")
    print("-" * 20)
    statements_success, statement_ids = test_statements_create(property_ids)
    test_results["statements_create"] = statements_success
    test_results["statements_get_all"] = test_statements_get_all()
    
    # 6. Dashboard Tests
    print("📈 DASHBOARD TESTS")
    print("-" * 20)
    test_results["dashboard_stats"] = test_dashboard_stats()
    
    # Summary
    print("=" * 60)
    print("📋 TEST SUMMARY")
    print("=" * 60)
    
    passed_tests = sum(1 for result in test_results.values() if result)
    total_tests = len(test_results)
    
    print(f"Total Tests: {total_tests}")
    print(f"Passed: {passed_tests}")
    print(f"Failed: {total_tests - passed_tests}")
    print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
    print()
    
    # Failed tests details
    failed_tests = [test_name for test_name, result in test_results.items() if not result]
    if failed_tests:
        print("❌ Failed Tests:")
        for test in failed_tests:
            print(f"   - {test}")
    else:
        print("🎉 All tests passed!")
    
    print()
    return test_results

if __name__ == "__main__":
    main()