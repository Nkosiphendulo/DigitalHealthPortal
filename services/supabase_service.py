from supabase import create_client
from config.config import SUPABASE_URL, SUPABASE_KEY

# Initialize Supabase client
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_table_data(table_name):
    """Fetch all data from a specific table."""
    response = supabase.table(table_name).select("*").execute()
    return response.data

def insert_data(table_name, data):
    """Insert data into a specific table."""
    response = supabase.table(table_name).insert(data).execute()
    return response.data

def update_data(table_name, match_conditions, updated_data):
    """Update data in a specific table based on match conditions."""
    response = supabase.table(table_name).update(updated_data).match(match_conditions).execute()
    return response.data

def delete_data(table_name, match_conditions):
    """Delete data from a specific table based on match conditions."""
    response = supabase.table(table_name).delete().match(match_conditions).execute()
    return response.data
