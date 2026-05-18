from flask import Flask, render_template, request, redirect, url_for, flash, session
import psycopg2
import psycopg2.extras

app = Flask(__name__)
app.secret_key = "boundless_examiner_ready_key"


def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        database="Boundless Moments",
        user="postgres",
        password="navraj",
        port="5432"
    )


@app.context_processor
def inject_global_data():
    return {"site_name": "Boundless Moments"}


# ── Home Page ──
@app.route("/")
def home():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    cur.execute("SELECT * FROM portfolio_items ORDER BY id DESC LIMIT 3")
    featured_items = cur.fetchall()

    cur.close()
    conn.close()

    return render_template("home.html", featured_items=featured_items)


# ── Portfolio Page ──
@app.route("/portfolio")
def portfolio():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    cur.execute("SELECT * FROM portfolio_items ORDER BY id DESC")
    portfolio_items = cur.fetchall()

    cur.close()
    conn.close()

    return render_template("portfolio.html", portfolio_items=portfolio_items)


# ── Gallery Page ──
@app.route("/gallery")
def gallery():
    category = request.args.get("category", "").strip()
    sort = request.args.get("sort", "newest").strip()

    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    query = "SELECT * FROM gallery_items"
    values = []

    if category:
        query += " WHERE category = %s"
        values.append(category)

    if sort == "oldest":
        query += " ORDER BY id ASC"
    elif sort == "title":
        query += " ORDER BY title ASC"
    else:
        query += " ORDER BY id DESC"

    cur.execute(query, values)
    gallery_items = cur.fetchall()

    cur.execute("SELECT DISTINCT category FROM gallery_items ORDER BY category ASC")
    categories = cur.fetchall()

    cur.close()
    conn.close()

    return render_template(
        "gallery.html",
        gallery_items=gallery_items,
        categories=categories,
        selected_category=category,
        selected_sort=sort
    )


# ── Experience Page ──
@app.route("/experience")
def experience():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    experiences = []
    achievements = []

    try:
        cur.execute("SELECT * FROM experiences ORDER BY id DESC")
        experiences = cur.fetchall()
    except Exception:
        conn.rollback()

    try:
        cur.execute("SELECT * FROM achievements ORDER BY year DESC")
        achievements = cur.fetchall()
    except Exception:
        conn.rollback()

    cur.close()
    conn.close()

    return render_template(
        "experience.html",
        experiences=experiences,
        achievements=achievements
    )


# ── Skills Page ──
@app.route("/skills")
def skills():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    cur.execute("SELECT * FROM skills ORDER BY proficiency DESC")
    skills_list = cur.fetchall()

    cur.execute("SELECT * FROM achievements ORDER BY year DESC")
    achievements = cur.fetchall()

    cur.close()
    conn.close()

    return render_template(
        "skills.html",
        skills_list=skills_list,
        achievements=achievements
    )


# ── Contact Page ──
@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        full_name = request.form.get("full_name", "").strip()
        email = request.form.get("email", "").strip()
        phone = request.form.get("phone", "").strip()
        subject = request.form.get("subject", "").strip()
        message = request.form.get("message", "").strip()

        if not full_name or not email or not subject or not message:
            flash("Please fill in all required fields.", "danger")
            return redirect(url_for("contact"))

        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute(
            """
            INSERT INTO contact_messages (full_name, email, phone, subject, message)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (full_name, email, phone, subject, message)
        )

        conn.commit()
        cur.close()
        conn.close()

        flash("Your message has been sent successfully.", "success")
        return redirect(url_for("contact"))

    return render_template("contact.html")


# ── Admin Panel ──
@app.route("/admin", methods=["GET", "POST"])
def admin():
    conn = get_db_connection()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

    if request.method == "POST" and request.form.get("form_type") == "login":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "").strip()

        cur.execute(
            "SELECT * FROM admin_users WHERE username = %s AND password = %s",
            (username, password)
        )
        admin_user = cur.fetchone()

        if admin_user:
            session["admin_logged_in"] = True
            session["admin_username"] = admin_user["username"]
            flash("Admin login successful.", "success")
        else:
            flash("Invalid admin credentials.", "danger")

        cur.close()
        conn.close()
        return redirect(url_for("admin"))

    if request.method == "POST" and request.form.get("form_type") == "add_portfolio":
        if not session.get("admin_logged_in"):
            flash("Please login first.", "danger")
            cur.close()
            conn.close()
            return redirect(url_for("admin"))

        title = request.form.get("title", "").strip()
        category = request.form.get("category", "").strip()
        description = request.form.get("description", "").strip()
        image_url = request.form.get("image_url", "").strip()

        if not title or not category or not description or not image_url:
            flash("Please fill in all portfolio fields.", "danger")
            cur.close()
            conn.close()
            return redirect(url_for("admin"))

        cur2 = conn.cursor()
        cur2.execute(
            """
            INSERT INTO portfolio_items (title, category, description, image_url)
            VALUES (%s, %s, %s, %s)
            """,
            (title, category, description, image_url)
        )
        conn.commit()
        cur2.close()

        flash("Portfolio item added successfully.", "success")
        cur.close()
        conn.close()
        return redirect(url_for("admin"))

    delete_id = request.args.get("delete")
    if delete_id and session.get("admin_logged_in"):
        cur2 = conn.cursor()
        cur2.execute("DELETE FROM portfolio_items WHERE id = %s", (delete_id,))
        conn.commit()
        cur2.close()
        flash("Portfolio item deleted successfully.", "success")
        cur.close()
        conn.close()
        return redirect(url_for("admin"))

    portfolio_items = []
    contact_messages = []

    if session.get("admin_logged_in"):
        cur.execute("SELECT * FROM portfolio_items ORDER BY id DESC")
        portfolio_items = cur.fetchall()

        cur.execute("SELECT * FROM contact_messages ORDER BY id DESC")
        contact_messages = cur.fetchall()

    cur.close()
    conn.close()

    return render_template(
        "admin.html",
        portfolio_items=portfolio_items,
        contact_messages=contact_messages
    )


@app.route("/logout")
def logout():
    session.clear()
    flash("Logged out successfully.", "success")
    return redirect(url_for("admin"))


if __name__ == "__main__":
    app.run(debug=True)