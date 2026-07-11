import os
import re
from pathlib import Path

# Paths
base_dir = Path("/Users/hernandomendoza/Documents/Desarrollo/Personal/nessastay-pms")
src_dir = base_dir / "src"
mock_file = src_dir / "lib/mock-data/tenants.ts"

# Read original mock file
with open(mock_file, "r") as f:
    content = f.read()

# Extract parts
hash_part = re.search(r'(const HASH = \{.*?\} as const;)', content, re.DOTALL).group(1)
tenants_part = re.search(r'(export const MOCK_TENANTS: Tenant\[\] = \[.*?\];)', content, re.DOTALL).group(1)
subs_part = re.search(r'(export const MOCK_SUBSCRIPTIONS: Subscription\[\] = \[.*?\];)', content, re.DOTALL).group(1)
props_part = re.search(r'(export const MOCK_PROPERTIES: Property\[\] = \[.*?\];)', content, re.DOTALL).group(1)
mkuser_part = re.search(r'(function mkUser\(.*?\} \n\}\n?)', content, re.DOTALL)
if mkuser_part:
    mkuser_part = mkuser_part.group(1)
else:
    # Alternative match
    mkuser_part = re.search(r'(function mkUser\(.*?^\})', content, re.DOTALL | re.MULTILINE).group(1)
users_part = re.search(r'(export const MOCK_USERS: User\[\] = \[.*?\];)', content, re.DOTALL).group(1)
rooms_part = re.search(r'(export const MOCK_HOTEL_ROOMS: HotelRoom\[\] = \[.*?\];)', content, re.DOTALL).group(1)
rates_part = re.search(r'(export const MOCK_ROOM_RATES: RoomRate\[\] = \[.*?\];)', content, re.DOTALL).group(1)

helpers_part = content[content.find("// ---- Helper functions ----"):]

# Tenants helpers
tenants_helpers = """
export function getTenantById(id: string): Tenant | undefined {
  return MOCK_TENANTS.find((t) => t.id === id);
}
export function getPropertyById(id: string): Property | undefined {
  return MOCK_PROPERTIES.find((p) => p.id === id);
}
export function getPropertiesByTenant(tenantId: string): Property[] {
  return MOCK_PROPERTIES.filter((p) => p.tenantId === tenantId);
}
export function getSubscriptionByTenant(tenantId: string): Subscription | undefined {
  return MOCK_SUBSCRIPTIONS.find((s) => s.tenantId === tenantId);
}
"""

# Users helpers
users_helpers = """
export function findUserByEmail(email: string): User | undefined {
  return MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
}
export function findUserByUsername(username: string): User | undefined {
  return MOCK_USERS.find((u) => u.username.toLowerCase() === username.toLowerCase());
}
export function findUserByLogin(login: string): User | undefined {
  return findUserByEmail(login) || findUserByUsername(login);
}
export function getUsersByProperty(propertyId: string): User[] {
  return MOCK_USERS.filter((u) => u.propertyId === propertyId);
}
export function getUsersByTenant(tenantId: string): User[] {
  return MOCK_USERS.filter((u) => u.tenantId === tenantId);
}
"""

# Rooms helpers
rooms_helpers = """
export function getRoomsByProperty(propertyId: string): HotelRoom[] {
  return MOCK_HOTEL_ROOMS.filter((r) => r.propertyId === propertyId);
}
export function getRatesByProperty(propertyId: string): RoomRate[] {
  return MOCK_ROOM_RATES.filter((r) => r.propertyId === propertyId);
}
"""

# Now write to the corresponding services
# 1. tenants.service.ts
tenants_svc_path = src_dir / "services/tenants.service.ts"
with open(tenants_svc_path, "r") as f:
    tenants_svc = f.read()
# Remove the old import and mock data comments
tenants_svc = re.sub(r'import \{.*?\} from "@/lib/mock-data/tenants";', '', tenants_svc, flags=re.DOTALL)
tenants_svc = tenants_svc.replace('// HOY: retorna datos mock de src/lib/mock-data/tenants.ts\n', '')
# Add the mocks
tenants_svc_new = f"""
{tenants_part}
{props_part}
{subs_part}
{tenants_helpers}
"""
with open(tenants_svc_path, "w") as f:
    f.write(tenants_svc.replace('import { Tenant, Property, Subscription } from "@/lib/types/auth";\n', 'import { Tenant, Property, Subscription } from "@/lib/types/auth";\n' + tenants_svc_new))

# 2. users.service.ts
users_svc_path = src_dir / "services/users.service.ts"
with open(users_svc_path, "r") as f:
    users_svc = f.read()
users_svc = re.sub(r'import \{.*?\} from "@/lib/mock-data/tenants";', '', users_svc, flags=re.DOTALL)
users_svc = users_svc.replace('// HOY: retorna datos mock de src/lib/mock-data/tenants.ts\n', '')
users_svc_new = f"""
import {{ generateUsername }} from "@/lib/services/crypto-service";
{hash_part}
{mkuser_part}
{users_part}
{users_helpers}
"""
with open(users_svc_path, "w") as f:
    f.write(users_svc.replace('import { User } from "@/lib/types/auth";\n', 'import { User } from "@/lib/types/auth";\n' + users_svc_new))

# 3. rooms.service.ts
rooms_svc_path = src_dir / "services/rooms.service.ts"
with open(rooms_svc_path, "r") as f:
    rooms_svc = f.read()
rooms_svc = re.sub(r'import \{.*?\} from "@/lib/mock-data/tenants";', '', rooms_svc, flags=re.DOTALL)
rooms_svc = rooms_svc.replace('// HOY: retorna datos mock de src/lib/mock-data/tenants.ts\n', '')
rooms_svc_new = f"""
{rooms_part}
{rates_part}
{rooms_helpers}
"""
with open(rooms_svc_path, "w") as f:
    f.write(rooms_svc.replace('import { HotelRoom, RoomRate } from "@/lib/types/auth";\n', 'import { HotelRoom, RoomRate } from "@/lib/types/auth";\n' + rooms_svc_new))

# 4. auth.service.ts (just change imports)
auth_svc_path = src_dir / "services/auth.service.ts"
with open(auth_svc_path, "r") as f:
    auth_svc = f.read()
auth_svc = re.sub(r'import \{.*?\} from "@/lib/mock-data/tenants";', 'import { MOCK_USERS, findUserByLogin } from "@/services/users.service";\nimport { getTenantById, getPropertyById } from "@/services/tenants.service";', auth_svc, flags=re.DOTALL)
with open(auth_svc_path, "w") as f:
    f.write(auth_svc)

# Now iterate over all files in src and update imports
def replace_imports(file_path):
    with open(file_path, "r") as f:
        content = f.read()
    
    if '@/lib/mock-data/tenants' not in content:
        return
    
    # We will just parse the imports and rewrite them
    # Find the import block for mock-data/tenants
    match = re.search(r'import \{(.*?)\} from "@/lib/mock-data/tenants";', content, re.DOTALL)
    if not match:
        return
        
    imports = [i.strip() for i in match.group(1).split(',')]
    
    tenants_imports = []
    users_imports = []
    rooms_imports = []
    
    tenants_list = ["MOCK_TENANTS", "MOCK_PROPERTIES", "MOCK_SUBSCRIPTIONS", "getTenantById", "getPropertyById", "getPropertiesByTenant", "getSubscriptionByTenant"]
    users_list = ["MOCK_USERS", "findUserByEmail", "findUserByUsername", "findUserByLogin", "getUsersByProperty", "getUsersByTenant"]
    rooms_list = ["MOCK_HOTEL_ROOMS", "MOCK_ROOM_RATES", "getRoomsByProperty", "getRatesByProperty"]
    
    for i in imports:
        if not i: continue
        if i in tenants_list: tenants_imports.append(i)
        elif i in users_list: users_imports.append(i)
        elif i in rooms_list: rooms_imports.append(i)
    
    new_imports = []
    if tenants_imports: new_imports.append(f'import {{ {", ".join(tenants_imports)} }} from "@/services/tenants.service";')
    if users_imports: new_imports.append(f'import {{ {", ".join(users_imports)} }} from "@/services/users.service";')
    if rooms_imports: new_imports.append(f'import {{ {", ".join(rooms_imports)} }} from "@/services/rooms.service";')
    
    new_imports_str = '\\n'.join(new_imports)
    content = content.replace(match.group(0), new_imports_str)
    
    with open(file_path, "w") as f:
        f.write(content)

for root, dirs, files in os.walk(src_dir):
    for file in files:
        if file.endswith('.ts') or file.endswith('.tsx'):
            replace_imports(os.path.join(root, file))

print("Refactor complete.")
