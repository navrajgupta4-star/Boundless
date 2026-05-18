import psycopg2

conn = psycopg2.connect(
    host="localhost",
    database="Boundless Moments",
    user="postgres",
    password="navraj",
    port="5432"
)
cur = conn.cursor()

# Create experiences table if it doesn't exist
cur.execute("""
    CREATE TABLE IF NOT EXISTS experiences (
        id SERIAL PRIMARY KEY,
        role VARCHAR(200) NOT NULL,
        company VARCHAR(200) NOT NULL,
        duration VARCHAR(100) NOT NULL,
        description TEXT,
        tags VARCHAR(500)
    )
""")

# Insert sample data only if table is empty
cur.execute("SELECT COUNT(*) FROM experiences")
count = cur.fetchone()[0]

if count == 0:
    cur.execute("""
        INSERT INTO experiences (role, company, duration, description, tags) VALUES
        ('Lead Photographer', 'Boundless Moments Studio', '2022 - Present',
         'Leading creative direction for wedding, portrait, and commercial photography projects. Managing a team of 3 photographers and coordinating with clients for premium photo shoots.',
         'Leadership, Wedding Photography, Commercial, Team Management'),
        ('Senior Photographer', 'SnapFrame Studios', '2019 - 2022',
         'Specialized in portrait and event photography. Delivered over 200 professional shoots and built a loyal client base across Kathmandu.',
         'Portrait, Events, Client Relations, Photo Editing'),
        ('Freelance Photographer', 'Self-Employed', '2017 - 2019',
         'Started professional photography career covering local events, cultural festivals, and personal portrait sessions. Built portfolio and online presence.',
         'Freelance, Cultural Events, Portraits, Social Media'),
        ('Photography Intern', 'PixelCraft Media', '2016 - 2017',
         'Assisted senior photographers on commercial shoots. Learned advanced lighting, post-production workflows, and studio management.',
         'Lighting, Post-Production, Studio Work, Learning')
    """)
    print("Sample experiences inserted successfully.")
else:
    print(f"Experiences table already has {count} entries, skipping seed data.")

conn.commit()
cur.close()
conn.close()
print("Done! Experiences table is ready.")
