import sys
import os
from core.config import settings
from supabase import create_client

def smoke_test():
    print("🚀 Starting Backend Smoke Test...")
    
    # 1. Supabase Connection
    try:
        sb = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)
        res = sb.table('areas').select('id', count='exact').limit(1).execute()
        print(f"✅ Supabase Reachable: {res.count is not None} (Count: {res.count})")
    except Exception as e:
        print(f"❌ Supabase Connection Failed: {e}")
        return False

    # 2. Config Verification
    if settings.GEMINI_API_KEY.startswith("AIza"):
        print("✅ Gemini API Key: Present and valid format")
    else:
        print("⚠️ Gemini API Key: Missing or invalid format")

    print("🏁 Backend Smoke Test Complete.")
    return True

if __name__ == "__main__":
    sys.path.append(os.getcwd())
    if not smoke_test():
        sys.exit(1)
