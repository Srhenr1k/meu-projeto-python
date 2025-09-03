import requests
import sys
import json
from datetime import datetime

class FormSystemAPITester:
    def __init__(self, base_url="https://form-manager-3.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, response_type='json'):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            print(f"   Status Code: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                if response_type == 'json':
                    try:
                        response_data = response.json()
                        print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                        return success, response_data
                    except:
                        return success, {}
                else:
                    return success, response.content
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_supervisor_login_valid(self):
        """Test supervisor login with valid credentials"""
        return self.run_test(
            "Supervisor Login (Valid)",
            "POST",
            "login-supervisor",
            200,
            data={"nome": "MARIANA MOTA", "senha": "marisupervisora"}
        )

    def test_supervisor_login_invalid(self):
        """Test supervisor login with invalid credentials"""
        return self.run_test(
            "Supervisor Login (Invalid)",
            "POST", 
            "login-supervisor",
            401,
            data={"nome": "WRONG", "senha": "wrong"}
        )

    def test_get_secretarios(self):
        """Test getting list of secretaries"""
        return self.run_test(
            "Get Secretaries List",
            "GET",
            "secretarios",
            200
        )

    def test_create_formulario(self):
        """Test creating a new form"""
        form_data = {
            "nome_celula": "Célula Teste",
            "setor": "Setor A",
            "lider_celula": "João Silva",
            "data": "2024-01-15",
            "lider_treinamento": "Maria Santos",
            "secretario": "CAROL",
            "membros_presentes": "10",
            "membros_faltantes": "2",
            "visitantes": "3",
            "resumo": "Reunião produtiva com boa participação",
            "dificuldades": "Algumas pessoas chegaram atrasadas",
            "observacoes": "Próxima reunião será no mesmo horário",
            "foto_base64": None,
            "semana": 3,
            "ano": 2024
        }
        
        return self.run_test(
            "Create Form",
            "POST",
            "formulario",
            200,
            data=form_data
        )

    def test_get_all_formularios(self):
        """Test getting all forms"""
        return self.run_test(
            "Get All Forms",
            "GET",
            "formularios",
            200
        )

    def test_get_formularios_by_secretario(self):
        """Test getting forms by secretary"""
        return self.run_test(
            "Get Forms by Secretary",
            "GET",
            "formularios/secretario/CAROL",
            200
        )

    def test_export_csv(self):
        """Test CSV export functionality"""
        return self.run_test(
            "Export CSV",
            "GET",
            "export-csv",
            200,
            response_type='csv'
        )

def main():
    print("🚀 Starting Form System API Tests")
    print("=" * 50)
    
    # Setup
    tester = FormSystemAPITester()
    
    # Test 1: Get Secretaries List
    success, secretarios_data = tester.test_get_secretarios()
    if success:
        print(f"   Found {len(secretarios_data.get('secretarios', []))} secretaries")
    
    # Test 2: Valid Supervisor Login
    success, login_data = tester.test_supervisor_login_valid()
    
    # Test 3: Invalid Supervisor Login
    tester.test_supervisor_login_invalid()
    
    # Test 4: Create Form
    success, form_data = tester.test_create_formulario()
    form_id = None
    if success and 'id' in form_data:
        form_id = form_data['id']
        print(f"   Created form with ID: {form_id}")
    
    # Test 5: Get All Forms
    success, all_forms = tester.test_get_all_formularios()
    if success:
        print(f"   Found {len(all_forms)} total forms")
    
    # Test 6: Get Forms by Secretary
    success, secretary_data = tester.test_get_formularios_by_secretario()
    if success:
        formularios = secretary_data.get('formularios', [])
        relatorio_semanas = secretary_data.get('relatorio_semanas', [])
        print(f"   Found {len(formularios)} forms for CAROL")
        print(f"   Found {len(relatorio_semanas)} weekly reports")
    
    # Test 7: Export CSV
    success, csv_data = tester.test_export_csv()
    if success:
        print(f"   CSV export successful, size: {len(csv_data)} bytes")
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 FINAL RESULTS:")
    print(f"   Tests Run: {tester.tests_run}")
    print(f"   Tests Passed: {tester.tests_passed}")
    print(f"   Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend tests passed!")
        return 0
    else:
        print("⚠️  Some backend tests failed!")
        return 1

if __name__ == "__main__":
    sys.exit(main())