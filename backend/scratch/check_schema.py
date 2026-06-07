import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")

async def check_schema():
    conn = await asyncpg.connect(DATABASE_URL)
    try:
        columns = await conn.fetch("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'performance_reviews'
        """)
        print("Columns in performance_reviews:")
        for col in columns:
            print(f"- {col['column_name']}")
    finally:
        await conn.close()

if __name__ == "__main__":
    asyncio.run(check_schema())
