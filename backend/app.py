from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta, date
from models import db, User, Expense, Budget, RecurringTransaction
from apscheduler.schedulers.background import BackgroundScheduler
import atexit

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:5174"])

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///finsight.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'finsight-secret-key-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)

db.init_app(app)
jwt = JWTManager(app)

with app.app_context():
    db.create_all()

# ========== HELPER: Add months safely ==========
def add_months(dt, months):
    month = dt.month - 1 + months
    year = dt.year + month // 12
    month = month % 12 + 1
    day = min(dt.day, [31, 29 if year % 4 == 0 and (year % 100 != 0 or year % 400 == 0) else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month-1])
    return date(year, month, day)

# ========== SCHEDULER JOB ==========
def create_recurring_transactions():
    """Check all active recurring rules and create actual transactions if their next_run_date <= today."""
    with app.app_context():
        today = date.today()
        recurs = RecurringTransaction.query.filter(
            RecurringTransaction.is_active == True,
            RecurringTransaction.next_run_date <= today
        ).all()
        for rec in recurs:
            # Create the actual income/expense entry
            new_entry = Expense(
                user_id=rec.user_id,
                description=f"{rec.description} (auto)",
                amount=rec.amount,
                category=rec.category,
                date=today,
                type=rec.type,
                notes=f"[Recurring] {rec.notes}" if rec.notes else "Auto-generated from recurring rule"
            )
            db.session.add(new_entry)
            db.session.commit()  # commit each to avoid long transaction

            # Calculate next run date based on frequency
            next_date = rec.next_run_date
            if rec.frequency == 'weekly':
                next_date += timedelta(weeks=rec.interval)
            elif rec.frequency == 'monthly':
                next_date = add_months(next_date, rec.interval)
            elif rec.frequency == 'yearly':
                next_date = next_date.replace(year=next_date.year + rec.interval)

            rec.next_run_date = next_date
            db.session.commit()

# Start background scheduler (checks every hour)
scheduler = BackgroundScheduler()
scheduler.add_job(func=create_recurring_transactions, trigger="interval", hours=1)
scheduler.start()
atexit.register(lambda: scheduler.shutdown())

# ========== AUTH ROUTES ==========
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    monthly_income = data.get('monthly_income', 0)
    
    if not name or not email or not password:
        return jsonify({'error': 'Missing required fields'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_pw = generate_password_hash(password)
    user = User(name=name, email=email, password_hash=hashed_pw, monthly_income=monthly_income)
    db.session.add(user)
    db.session.flush()
    
    today = datetime.now().date()
    income_entry = Expense(
        user_id=user.id,
        description="Salary (Registration)",
        amount=monthly_income,
        category="Salary",
        date=today,
        type="income",
        notes="Auto-created from signup"
    )
    db.session.add(income_entry)
    db.session.commit()
    
    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'monthly_income': user.monthly_income
        }
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    access_token = create_access_token(identity=str(user.id))
    return jsonify({
        'access_token': access_token,
        'user': {'id': user.id, 'name': user.name, 'email': user.email, 'monthly_income': user.monthly_income}
    })

# ========== EXPENSE ROUTES ==========
@app.route('/api/expenses', methods=['GET'])
@jwt_required()
def get_expenses():
    user_id = get_jwt_identity()
    expenses = Expense.query.filter_by(user_id=user_id).order_by(Expense.date.desc()).all()
    return jsonify([{
        'id': e.id,
        'description': e.description,
        'amount': e.amount,
        'category': e.category,
        'date': e.date.isoformat(),
        'type': e.type,
        'notes': e.notes
    } for e in expenses])

@app.route('/api/expenses', methods=['POST'])
@jwt_required()
def add_expense():
    user_id = get_jwt_identity()
    data = request.json
    expense = Expense(
        user_id=user_id,
        description=data['description'],
        amount=data['amount'],
        category=data['category'],
        date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
        type=data['type'],
        notes=data.get('notes', '')
    )
    db.session.add(expense)
    db.session.commit()
    return jsonify({'id': expense.id, 'message': 'Expense added'}), 201

@app.route('/api/expenses/<int:expense_id>', methods=['PUT'])
@jwt_required()
def update_expense(expense_id):
    user_id = get_jwt_identity()
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first()
    if not expense:
        return jsonify({'error': 'Expense not found'}), 404
    
    data = request.json
    expense.description = data.get('description', expense.description)
    expense.amount = data.get('amount', expense.amount)
    expense.category = data.get('category', expense.category)
    expense.date = datetime.strptime(data['date'], '%Y-%m-%d').date() if data.get('date') else expense.date
    expense.type = data.get('type', expense.type)
    expense.notes = data.get('notes', expense.notes)
    
    db.session.commit()
    return jsonify({'message': 'Expense updated'})

@app.route('/api/expenses/<int:expense_id>', methods=['DELETE'])
@jwt_required()
def delete_expense(expense_id):
    user_id = get_jwt_identity()
    expense = Expense.query.filter_by(id=expense_id, user_id=user_id).first()
    if not expense:
        return jsonify({'error': 'Expense not found'}), 404
    
    db.session.delete(expense)
    db.session.commit()
    return jsonify({'message': 'Expense deleted'})

# ========== BUDGET ROUTES ==========
@app.route('/api/budgets', methods=['GET'])
@jwt_required()
def get_budgets():
    user_id = get_jwt_identity()
    budgets = Budget.query.filter_by(user_id=user_id).all()
    return jsonify({b.category: b.limit_amount for b in budgets})

@app.route('/api/budgets', methods=['POST'])
@jwt_required()
def set_budget():
    user_id = get_jwt_identity()
    data = request.json
    category = data.get('category')
    limit = data.get('limit')
    
    budget = Budget.query.filter_by(user_id=user_id, category=category).first()
    if budget:
        budget.limit_amount = limit
    else:
        budget = Budget(user_id=user_id, category=category, limit_amount=limit)
        db.session.add(budget)
    
    db.session.commit()
    return jsonify({'message': 'Budget saved'})

@app.route('/api/budgets/<category>', methods=['DELETE'])
@jwt_required()
def delete_budget(category):
    user_id = get_jwt_identity()
    budget = Budget.query.filter_by(user_id=user_id, category=category).first()
    if budget:
        db.session.delete(budget)
        db.session.commit()
    return jsonify({'message': 'Budget deleted'})

# ========== PROFILE ROUTES ==========
@app.route('/api/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    return jsonify({
        'name': user.name,
        'email': user.email,
        'monthly_income': user.monthly_income
    })

@app.route('/api/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.json
    
    user.name = data.get('name', user.name)
    user.email = data.get('email', user.email)
    user.monthly_income = data.get('monthly_income', user.monthly_income)
    
    db.session.commit()
    return jsonify({'message': 'Profile updated'})

# ========== RECURRING TRANSACTIONS ROUTES ==========
@app.route('/api/recurring', methods=['GET'])
@jwt_required()
def get_recurring():
    user_id = get_jwt_identity()
    recurs = RecurringTransaction.query.filter_by(user_id=user_id).order_by(RecurringTransaction.next_run_date).all()
    return jsonify([{
        'id': r.id,
        'description': r.description,
        'amount': r.amount,
        'category': r.category,
        'type': r.type,
        'notes': r.notes,
        'frequency': r.frequency,
        'interval': r.interval,
        'next_run_date': r.next_run_date.isoformat(),
        'is_active': r.is_active
    } for r in recurs])


@app.route('/api/recurring', methods=['POST'])
@jwt_required()
def add_recurring():
    user_id = get_jwt_identity()
    data = request.json

    freq = data['frequency']
    interval = data.get('interval', 1)
    today = date.today()

    # Create the recurring rule record
    rec = RecurringTransaction(
        user_id=user_id,
        description=data['description'],
        amount=data['amount'],
        category=data['category'],
        type=data['type'],
        notes=data.get('notes', ''),
        frequency=freq,
        interval=interval,
        next_run_date=today,          # temporary, will be updated below
        is_active=True
    )
    db.session.add(rec)
    db.session.flush()  # get rec.id

    # ✅ ALWAYS create an expense/income entry for TODAY
    first_entry = Expense(
        user_id=user_id,
        description=f"{data['description']} (auto)",
        amount=data['amount'],
        category=data['category'],
        date=today,
        type=data['type'],
        notes=f"[Recurring] {data.get('notes', '')}"
    )
    db.session.add(first_entry)

    # Calculate next run date from today
    if freq == 'weekly':
        next_run = today + timedelta(weeks=interval)
    elif freq == 'monthly':
        next_run = add_months(today, interval)
    else:  # yearly
        next_run = today.replace(year=today.year + interval)

    rec.next_run_date = next_run
    db.session.commit()

    return jsonify({'message': 'Recurring rule added, first entry created now', 'id': rec.id}), 201


@app.route('/api/recurring/<int:rid>', methods=['PUT'])
@jwt_required()
def update_recurring(rid):
    user_id = get_jwt_identity()
    rec = RecurringTransaction.query.filter_by(id=rid, user_id=user_id).first()
    if not rec:
        return jsonify({'error': 'Not found'}), 404
    
    data = request.json
    rec.description = data.get('description', rec.description)
    rec.amount = data.get('amount', rec.amount)
    rec.category = data.get('category', rec.category)
    rec.type = data.get('type', rec.type)
    rec.notes = data.get('notes', rec.notes)
    rec.frequency = data.get('frequency', rec.frequency)
    rec.interval = data.get('interval', rec.interval)
    rec.is_active = data.get('is_active', rec.is_active)
    # Note: start_date is not updated for existing rules (by design)
    
    db.session.commit()
    return jsonify({'message': 'Updated'})

@app.route('/api/recurring/<int:rid>', methods=['DELETE'])
@jwt_required()
def delete_recurring(rid):
    user_id = get_jwt_identity()
    rec = RecurringTransaction.query.filter_by(id=rid, user_id=user_id).first()
    if rec:
        db.session.delete(rec)
        db.session.commit()
    return jsonify({'message': 'Deleted'})

if __name__ == '__main__':
    print("🚀 Server running with recurring scheduler (checks every hour)")
    app.run(debug=True, port=5000)