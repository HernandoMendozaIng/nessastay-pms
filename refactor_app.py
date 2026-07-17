import re
import os

app_path = "/Users/hernandomendoza/Documents/Desarrollo/Personal/nessastay-pms/src/App.tsx"

with open(app_path, "r") as f:
    content = f.read()

def replacer(match):
    name = match.group(1)
    path = match.group(2)
    return f'const {name} = lazy(() => import("{path}"));'

import_pattern = re.compile(r'^import\s+([A-Z][a-zA-Z0-9_]*)\s+from\s+"(\./pages/[^"]+)";', re.MULTILINE)
new_content = import_pattern.sub(replacer, content)

if 'import { lazy, Suspense }' not in new_content:
    if 'import React' in new_content:
        new_content = new_content.replace('import React', 'import React, { lazy, Suspense }')
    elif 'import { BrowserRouter' in new_content:
        new_content = 'import { lazy, Suspense } from "react";\n' + new_content

new_content = new_content.replace('const ChangePassword = lazy(() => import("./pages/ChangePassword"));', 'const ChangePassword = lazy(() => import("./pages/ChangePassword"));\nconst ReportsDashboard = lazy(() => import("./pages/ReportsDashboard"));')

route_reports = '<Route path="/app/reports" element={<ProtectedRoute module="reports"><ReportsDashboard /></ProtectedRoute>} />'
new_content = new_content.replace('<Route path="/app/settings"', f'{route_reports}\n                <Route path="/app/settings"')
new_content = new_content.replace('<Route path="/reports" element={<Navigate to="/app/reports" replace />} />\n', '')
new_content = new_content.replace('<Route path="/settings" element={<Navigate to="/app/settings"', f'<Route path="/reports" element={{<Navigate to="/app/reports" replace />}} />\n                <Route path="/settings" element={{<Navigate to="/app/settings"')

suspense_wrapper = """<Suspense fallback={<div className="h-screen w-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
              <Routes>"""
new_content = new_content.replace('<Routes>', suspense_wrapper)
new_content = new_content.replace('</Routes>', '</Routes>\n              </Suspense>')

with open(app_path, "w") as f:
    f.write(new_content)

print("App.tsx refactored for lazy loading.")
