from app import app, db
from models import User, Expense, Budget
from werkzeug.security import generate_password_hash
from datetime import datetime, timedelta

with app.app_context():
    # Check if demo user exists
    demo = User.query.filter_by(email='demo@finsight.com').first()
    if not demo:
        demo = User(
            name='Bazil Ansari',
            email='demo@finsight.com',
            password_hash=generate_password_hash('demo1234'),
            monthly_income=75000
        )
        db.session.add(demo)
        db.session.flush()
        
        # Demo expenses
        demo_expenses = [
            ('Monthly Rent', 'Rent', 20000, datetime(2026, 4, 1), 'expense', ''),
            ('Grocery Shopping', 'Food', 4500, datetime(2026, 4, 3), 'expense', 'Big Bazaar'),
            ('Uber/Ola rides', 'Transport', 2100, datetime(2026, 4, 5), 'expense', ''),
            ('Netflix + Hotstar', 'Entertainment', 800, datetime(2026, 4, 6), 'expense', ''),
            ('Doctor Visit', 'Health', 1500, datetime(2026, 4, 8), 'expense', 'Fever consultation'),
            ('Zomato Orders', 'Food', 3200, datetime(2026, 4, 10), 'expense', ''),
            ('Amazon Shopping', 'Shopping', 3800, datetime(2026, 4, 12), 'expense', 'Clothes'),
            ('Electricity Bill', 'Utilities', 1800, datetime(2026, 4, 14), 'expense', ''),
            ('Salary April', 'Salary', 75000, datetime(2026, 4, 1), 'income', ''),
            ('Freelance Project', 'Freelance', 12000, datetime(2026, 4, 15), 'income', 'Website design'),
            ('Online Course', 'Education', 2500, datetime(2026, 4, 16), 'expense', 'Udemy'),
            ('Petrol', 'Transport', 900, datetime(2026, 4, 18), 'expense', ''),
            ('March Expenses', 'Food', 5800, datetime(2026, 3, 15), 'expense', ''),
            ('March Rent', 'Rent', 20000, datetime(2026, 3, 1), 'expense', ''),
            ('March Salary', 'Salary', 75000, datetime(2026, 3, 1), 'income', ''),
            ('Feb Expenses', 'Food', 6200, datetime(2026, 2, 10), 'expense', ''),
            ('Feb Rent', 'Rent', 20000, datetime(2026, 2, 1), 'expense', ''),
            ('Feb Salary', 'Salary', 75000, datetime(2026, 2, 1), 'income', ''),
        ]
        
        for desc, cat, amt, date, typ, notes in demo_expenses:
            exp = Expense(
                user_id=demo.id,
                description=desc,
                amount=amt,
                category=cat,
                date=date,
                type=typ,
                notes=notes
            )
            db.session.add(exp)
        
        # Demo budgets
        demo_budgets = [
            ('Food', 6000), ('Transport', 3000), ('Rent', 22000),
            ('Entertainment', 1500), ('Shopping', 3000), ('Health', 2000)
        ]
        
        for cat, limit in demo_budgets:
            budget = Budget(user_id=demo.id, category=cat, limit_amount=limit)
            db.session.add(budget)
        
        db.session.commit()
        print("Demo user created!")
    else:
        print("Demo user already exists")