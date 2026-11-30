import os
import sys
import json
import base64
import mimetypes
import urllib.request
import ssl
import blake3

IGNORE_DIRS = {'.git', 'scripts', '.gemini', '.system_generated'}
IGNORE_FILES = {'manifest.json', '.gitignore', 'test_hash.txt'}

def get_files_to_upload(base_dir):
    file_map = {}
    for root, dirs, files in os.walk(base_dir):
        # Exclude ignore dirs
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS and not d.startswith('.')]
        for f in files:
            if f in IGNORE_FILES or f.startswith('test_') or f.endswith('.py') or f.endswith('.log'):
                continue
            full_path = os.path.join(root, f)
            rel_path = os.path.relpath(full_path, base_dir).replace('\\', '/')
            
            with open(full_path, 'rb') as fp:
                data = fp.read()
            
            b64_str = base64.b64encode(data).decode('ascii')
            _, ext = os.path.splitext(f)
            ext_clean = ext[1:] if ext.startswith('.') else ''
            
            hasher = blake3.blake3()
            hasher.update(b64_str.encode('utf-8'))
            hasher.update(ext_clean.encode('utf-8'))
            file_hash = hasher.hexdigest()[:32]
            
            ctype, _ = mimetypes.guess_type(full_path)
            if not ctype:
                if f.endswith('.html'):
                    ctype = 'text/html'
                elif f.endswith('.css'):
                    ctype = 'text/css'
                elif f.endswith('.js'):
                    ctype = 'application/javascript'
                elif f.endswith('.json'):
                    ctype = 'application/json'
                else:
                    ctype = 'application/octet-stream'
            
            file_map[rel_path] = {
                'path': full_path,
                'hash': file_hash,
                'contentType': ctype,
                'b64': b64_str,
                'size': len(data)
            }
    return file_map

def cf_api_request(url, payload, jwt):
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {jwt}"
        },
        method="POST"
    )
    ctx = ssl.create_default_context()
    with urllib.request.urlopen(req, context=ctx) as resp:
        return json.loads(resp.read().decode('utf-8'))

def main():
    if len(sys.argv) < 2:
        print("Usage: python upload_pages_assets.py <jwt>")
        sys.exit(1)
        
    jwt = sys.argv[1]
    base_dir = r"c:\Users\m\Documents\tweakmod"
    file_map = get_files_to_upload(base_dir)
    print(f"Total files mapped: {len(file_map)}")

    all_hashes = [f['hash'] for f in file_map.values()]
    print(f"Checking missing hashes ({len(all_hashes)} total)...")
    
    check_resp = cf_api_request(
        "https://api.cloudflare.com/client/v4/pages/assets/check-missing",
        {"hashes": all_hashes},
        jwt
    )
    missing = check_resp.get("result", [])
    print(f"Missing hashes to upload: {len(missing)}")

    # Upload missing
    if missing:
        missing_set = set(missing)
        files_to_upload = [f for f in file_map.values() if f['hash'] in missing_set]
        
        # Batch in chunks of 50
        chunk_size = 50
        for i in range(0, len(files_to_upload), chunk_size):
            chunk = files_to_upload[i:i+chunk_size]
            payload = [
                {
                    "key": f['hash'],
                    "value": f['b64'],
                    "metadata": {"contentType": f['contentType']},
                    "base64": True
                }
                for f in chunk
            ]
            print(f"Uploading chunk {i//chunk_size + 1} ({len(chunk)} files)...")
            upload_resp = cf_api_request(
                "https://api.cloudflare.com/client/v4/pages/assets/upload",
                payload,
                jwt
            )
            if not upload_resp.get("success"):
                print("Upload failed:", upload_resp)
                sys.exit(1)
        print("All missing files uploaded successfully.")
        
    # Upsert hashes
    print("Upserting asset hashes...")
    upsert_resp = cf_api_request(
        "https://api.cloudflare.com/client/v4/pages/assets/upsert-hashes",
        {"hashes": all_hashes},
        jwt
    )
    print("Upsert status:", upsert_resp.get("success"))

    # Generate manifest: format is {"/rel/path": hash}
    manifest = {f"/{k}": v['hash'] for k, v in file_map.items()}
    out_manifest = os.path.join(base_dir, "manifest.json")
    with open(out_manifest, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
    print(f"Manifest saved to {out_manifest} with {len(manifest)} files.")

if __name__ == "__main__":
    main()
