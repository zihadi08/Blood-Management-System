import os
import re
import subprocess
import sys
from pathlib import Path

def find_django_project_root(start_path="."):
    """Find the Django project root directory"""
    current_path = Path(start_path).resolve()
    
    # Look for manage.py or settings.py
    for path in [current_path] + list(current_path.parents):
        if (path / "manage.py").exists():
            return path
        # Check for settings directory
        settings_dirs = list(path.glob("*/settings")) + list(path.glob("*/settings.py"))
        if settings_dirs:
            return path
    return current_path

def extract_imports_from_file(file_path):
    """Extract imported packages from a Python file"""
    imports = set()
    
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
            
            # Find import statements
            import_patterns = [
                r'^\s*import\s+([^\n]+)',  # import x, y.z
                r'^\s*from\s+([^\s\.]+)'   # from x import y
            ]
            
            for pattern in import_patterns:
                matches = re.findall(pattern, content, re.MULTILINE)
                for match in matches:
                    # Get the first part of the import (before any dot)
                    package = match.split('.')[0].split()[0]
                    if package and not package.startswith('.'):
                        imports.add(package)
                        
    except (UnicodeDecodeError, FileNotFoundError, PermissionError):
        pass
        
    return imports

def scan_django_project(project_root):
    """Scan Django project for imports"""
    all_imports = set()
    
    # Files and directories to scan
    scan_dirs = [
        project_root,
        project_root / "apps",
        project_root / "backend",
    ]
    
    # Also look for common Django app directories
    for item in project_root.iterdir():
        if item.is_dir() and not item.name.startswith(('.', '__')) and not item.name in ['venv', 'env', 'node_modules', 'static', 'media']:
            scan_dirs.append(item)
    
    for scan_dir in scan_dirs:
        if not scan_dir.exists():
            continue
            
        print(f"Scanning: {scan_dir}")
        
        for py_file in scan_dir.rglob("*.py"):
            # Skip virtual environment and cache files
            if any(part in str(py_file) for part in ['venv', 'env', '__pycache__', '.pyc']):
                continue
                
            imports = extract_imports_from_file(py_file)
            all_imports.update(imports)
    
    return all_imports

def get_installed_packages():
    """Get currently installed packages using pip freeze"""
    try:
        result = subprocess.run([sys.executable, '-m', 'pip', 'freeze'], 
                              capture_output=True, text=True, check=True)
        return result.stdout.strip().split('\n')
    except subprocess.CalledProcessError:
        return []

def filter_django_imports(imports):
    """Filter out Python built-in modules and keep only external packages"""
    # Common Python standard library modules to exclude
    stdlib_modules = {
        'os', 'sys', 're', 'json', 'datetime', 'time', 'pathlib', 'logging',
        'decimal', 'math', 'random', 'collections', 'itertools', 'functools',
        'threading', 'multiprocessing', 'subprocess', 'argparse', 'configparser',
        'csv', 'xml', 'html', 'urllib', 'http', 'socket', 'ssl', 'hashlib',
        'base64', 'pickle', 'sqlite3', 'tempfile', 'shutil', 'glob', 'fnmatch',
        'inspect', 'traceback', 'unittest', 'doctest', 'pdb', 'platform',
        'typing', 'abc', 'contextlib', 'copy', 'pprint', 'weakref', 'enum',
        'struct', 'binascii', 'mmap', 'readline', 'rlcompleter', 'stat',
        'errno', 'ctypes', 'select', 'selectors', 'asyncore', 'asynchat',
        'signal', 'socket', 'ssl', 'zlib', 'gzip', 'bz2', 'lzma', 'zipfile',
        'tarfile', 'fnmatch', 'linecache', 'locale', 'gettext', 'string',
        'difflib', 'textwrap', 'unicodedata', 'stringprep', 'reprlib',
        'dataclasses', 'ast', 'symtable', 'xdrlib', 'plistlib', 'shelve',
        'dbm', 'sqlite3', 'pickle', 'copyreg', 'marshal', 'warnings', 'builtins',
        'codecs', 'io', '_thread', '_dummy_thread', '_weakref', '_collections',
        'heapq', 'bisect', 'array', 'weakref', 'types', 'operator', 'functools',
        'itertools', 'collections', 'reprlib', 'enum', 'numbers', 'math', 'cmath',
        'decimal', 'fractions', 'random', 'statistics', 'datetime', 'calendar',
        'zoneinfo', 'time', 'operator', 'functools', 'itertools', 'contextlib',
        'dataclasses', 'typing', 'pydoc', 'doctest', 'unittest', 'lib2to3',
        'test', 'threading', 'multiprocessing', 'concurrent', 'subprocess',
        'sched', 'queue', '_thread', '_dummy_thread', 'dummy_threading',
        'asyncio', 'selectors', 'asyncore', 'asynchat', 'signal', 'mmap',
        'readline', 'rlcompleter', 'dbm', 'sqlite3', 'pickle', 'shelve',
        'marshal', 'warnings', 'builtins', 'codecs', 'io', 'fileinput',
        'stat', 'filecmp', 'tempfile', 'glob', 'fnmatch', 'linecache',
        'shutil', 'macpath', 'django'  # django is handled separately
    }
    
    # Common Django-related imports that might not be actual packages
    django_related = {
        'settings', 'urls', 'wsgi', 'models', 'views', 'forms', 'admin',
        'apps', 'tests', 'migrations', 'serializers', 'validators', 'decorators',
        'middleware', 'context_processors', 'templatetags', 'management',
        'commands', 'signals', 'utils', 'core', 'db', 'contrib', 'conf'
    }
    
    external_packages = set()
    
    for package in imports:
        package_lower = package.lower()
        
        # Skip standard library and Django internals
        if (package in stdlib_modules or 
            package_lower in stdlib_modules or
            package in django_related or
            package_lower in django_related or
            package.startswith('_') or
            len(package) <= 2):
            continue
            
        external_packages.add(package)
    
    return external_packages

def map_imports_to_packages(imports):
    """Map import names to actual package names"""
    # Common mapping of import names to package names
    common_mappings = {
        'PIL': 'Pillow',
        'yaml': 'PyYAML',
        'dateutil': 'python-dateutil',
        'decouple': 'python-decouple',
        'corsheaders': 'django-cors-headers',
        'rest_framework': 'djangorestframework',
        'simplejwt': 'djangorestframework-simplejwt',
        'psycopg2': 'psycopg2-binary',
        'whitenoise': 'whitenoise',
        'gunicorn': 'gunicorn',
        'dj_database_url': 'dj-database-url',
    }
    
    packages = set()
    
    for imp in imports:
        package = common_mappings.get(imp, imp)
        packages.add(package)
    
    return packages

def generate_requirements(project_path="."):
    """Main function to generate requirements.txt"""
    print("🔍 Finding Django project root...")
    project_root = find_django_project_root(project_path)
    print(f"📁 Project root: {project_root}")
    
    print("🔍 Scanning project for imports...")
    imports = scan_django_project(project_root)
    
    print("🔍 Filtering external packages...")
    external_packages = filter_django_imports(imports)
    
    print("🔍 Mapping imports to package names...")
    packages = map_imports_to_packages(external_packages)
    
    print("🔍 Getting currently installed packages...")
    installed_packages = get_installed_packages()
    
    # Create requirements content
    requirements_content = []
    
    # Add Django packages first
    django_packages = [pkg for pkg in installed_packages if 'django' in pkg.lower()]
    for pkg in django_packages:
        requirements_content.append(pkg)
    
    # Add other detected packages
    for package in sorted(packages):
        # Check if this package is already in installed packages
        if not any(package.lower() in pkg.lower() for pkg in installed_packages):
            # Try to find version from installed packages
            matching_packages = [pkg for pkg in installed_packages if package.lower() in pkg.lower().replace('-', '_')]
            if matching_packages:
                requirements_content.extend(matching_packages)
            else:
                requirements_content.append(package)
    
    # Remove duplicates and sort
    requirements_content = sorted(list(set(requirements_content)))
    
    # Write to requirements.txt
    output_file = project_root / "requirements.txt"
    with open(output_file, 'w', encoding='utf-8') as f:
        for requirement in requirements_content:
            f.write(requirement + '\n')
    
    print(f"✅ Generated {output_file}")
    print(f"📦 Found {len(requirements_content)} packages")
    
    # Show the generated content
    print("\n📋 Generated requirements.txt:")
    print("=" * 50)
    for req in requirements_content:
        print(req)
    
    return requirements_content

if __name__ == "__main__":
    # Use current directory or provided path
    project_path = sys.argv[1] if len(sys.argv) > 1 else "."
    
    try:
        requirements = generate_requirements(project_path)
        print(f"\n🎉 Successfully generated requirements.txt with {len(requirements)} packages!")
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)
