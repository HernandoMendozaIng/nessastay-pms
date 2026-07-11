import os
from pathlib import Path

base_dir = Path("/Users/hernandomendoza/Documents/Desarrollo/Personal/nessastay-pms")
src_dir = base_dir / "src"

for root, dirs, files in os.walk(src_dir):
    for file in files:
        if file.endswith('.ts') or file.endswith('.tsx'):
            file_path = os.path.join(root, file)
            with open(file_path, "r") as f:
                content = f.read()
            
            if r'\nimport' in content:
                content = content.replace(r'\nimport', '\nimport')
                with open(file_path, "w") as f:
                    f.write(content)

print("Fixed literal newlines.")
