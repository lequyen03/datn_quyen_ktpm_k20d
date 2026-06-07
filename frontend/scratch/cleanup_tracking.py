import os
import re

def remove_tracking_classes(directory):
    # Regex cho Tailwind tracking classes
    pattern = re.compile(r'\s*tracking-(?:tight(?:er)?|wide(?:r|st)?|\[[^\]]+\])')
    
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith('.tsx') or file.endswith('.ts'):
                path = os.path.join(root, file)
                try:
                    with open(path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    new_content = pattern.sub('', content)
                    
                    if content != new_content:
                        with open(path, 'w', encoding='utf-8') as f:
                            f.write(new_content)
                        print(f"Cleaned tracking from: {file}")
                except Exception as e:
                    print(f"Error processing {file}: {e}")

if __name__ == "__main__":
    frontend_src = r"c:\web\datn\datn_quyen_cntt_k20d\frontend\src"
    remove_tracking_classes(frontend_src)
