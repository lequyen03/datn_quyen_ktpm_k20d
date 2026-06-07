import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

async def add_columns():
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        await conn.execute("""
            ALTER TABLE performance_reviews 
            ADD COLUMN IF NOT EXISTS self_criteria_scores JSONB DEFAULT '{}',
            ADD COLUMN IF NOT EXISTS manager_criteria_scores JSONB DEFAULT '{}'
        """)
        print("✅ Added columns successfully.")
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        await conn.close()

if __name__ == "__main__":
    asyncio.run(add_columns())
