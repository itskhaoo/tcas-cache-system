from flask import Blueprint, request, jsonify
from datetime import datetime
from models import db, Student
from cache import TCASCache

api_bp = Blueprint('api', __name__, url_prefix='/api')
cache = TCASCache(max_size=1000, ttl_hours=24)

# ==================== STUDENT ROUTES ====================

@api_bp.route('/students', methods=['POST'])
def add_student():
    """Add new student"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required = ['name', 'email', 'phone', 'student_id']
        if not all(k in data for k in required):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Check if student exists
        existing = Student.query.filter_by(email=data['email']).first()
        if existing:
            return jsonify({'error': 'Student already exists'}), 400
        
        # Create new student
        student = Student(
            name=data['name'],
            email=data['email'],
            phone=data['phone'],
            student_id=data['student_id'],
            thai_score=float(data.get('thai_score', 0)),
            math_score=float(data.get('math_score', 0)),
            english_score=float(data.get('english_score', 0)),
            science_score=float(data.get('science_score', 0)),
            social_score=float(data.get('social_score', 0)),
            gpa=float(data.get('gpa', 0))
        )
        
        # Add choices if provided
        if 'university_choices' in data:
            for choice in data['university_choices']:
                student.add_university_choice(choice)
        
        db.session.add(student)
        db.session.commit()
        
        # Add to cache
        cache.set(student.id, student.to_dict())
        
        return jsonify({
            'message': 'Student added successfully',
            'student': student.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@api_bp.route('/students/<int:student_id>', methods=['GET'])
def get_student(student_id):
    """Get student information"""
    try:
        # Check cache first
        cached = cache.get(student_id)
        if cached:
            return jsonify(cached), 200
        
        # Get from database
        student = Student.query.get(student_id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        # Add to cache
        student_data = student.to_dict()
        cache.set(student_id, student_data)
        
        return jsonify(student_data), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@api_bp.route('/students/search', methods=['GET'])
def search_students():
    """Search students by name or email"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({'error': 'Search query required'}), 400
        
        students = Student.query.filter(
            (Student.name.ilike(f'%{query}%')) |
            (Student.email.ilike(f'%{query}%')) |
            (Student.student_id.ilike(f'%{query}%'))
        ).limit(20).all()
        
        return jsonify({
            'results': [s.to_dict() for s in students],
            'count': len(students)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ==================== CONFIRM/WITHDRAW ROUTES ====================

@api_bp.route('/students/<int:student_id>/confirm', methods=['POST'])
def confirm_choice(student_id):
    """Confirm university choice (ยืนยันสิด)"""
    try:
        data = request.get_json()
        if not data or 'university_choice' not in data:
            return jsonify({'error': 'University choice required'}), 400
        
        student = Student.query.get(student_id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        if student.is_withdrawn:
            return jsonify({'error': 'Cannot confirm withdrawn choice'}), 400
        
        student.confirmed_choice = data['university_choice']
        student.is_confirmed = True
        student.status = 'confirmed'
        student.confirmed_at = datetime.utcnow()
        
        db.session.commit()
        
        # Update cache
        cache.delete(student_id)
        
        return jsonify({
            'message': 'Choice confirmed successfully',
            'student': student.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@api_bp.route('/students/<int:student_id>/withdraw', methods=['POST'])
def withdraw_choice(student_id):
    """Withdraw choice (สละสิด)"""
    try:
        student = Student.query.get(student_id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        if student.is_withdrawn:
            return jsonify({'error': 'Already withdrawn'}), 400
        
        student.is_withdrawn = True
        student.status = 'withdrawn'
        student.withdrawn_at = datetime.utcnow()
        student.confirmed_choice = None
        student.is_confirmed = False
        
        db.session.commit()
        
        # Update cache
        cache.delete(student_id)
        
        return jsonify({
            'message': 'Choice withdrawn successfully',
            'student': student.to_dict()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# ==================== RANKING ROUTES ====================

@api_bp.route('/ranking', methods=['GET'])
def get_ranking():
    """Get ranking list sorted by score (การจัดสิบอันดับ)"""
    try:
        limit = request.args.get('limit', 50, type=int)
        
        # Get all confirmed students
        students = Student.query.filter_by(is_confirmed=True).all()
        
        # Sort by total score (descending)
        sorted_students = sorted(
            students,
            key=lambda x: x.calculate_total_score(),
            reverse=True
        )[:limit]
        
        # Add rank
        ranking = []
        for rank, student in enumerate(sorted_students, 1):
            student_data = student.to_dict()
            student_data['rank'] = rank
            student_data['total_score'] = student.calculate_total_score()
            ranking.append(student_data)
        
        return jsonify({
            'ranking': ranking,
            'count': len(ranking)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ==================== STATUS ROUTES ====================

@api_bp.route('/status/<int:student_id>', methods=['GET'])
def get_status(student_id):
    """Get application status"""
    try:
        student = Student.query.get(student_id)
        if not student:
            return jsonify({'error': 'Student not found'}), 404
        
        return jsonify({
            'student_id': student.student_id,
            'name': student.name,
            'status': student.status,
            'is_confirmed': student.is_confirmed,
            'is_withdrawn': student.is_withdrawn,
            'confirmed_choice': student.confirmed_choice,
            'confirmed_at': student.confirmed_at.isoformat() if student.confirmed_at else None,
            'withdrawn_at': student.withdrawn_at.isoformat() if student.withdrawn_at else None
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ==================== CACHE ROUTES ====================

@api_bp.route('/cache/stats', methods=['GET'])
def get_cache_stats():
    """Get cache statistics"""
    return jsonify(cache.get_cache_stats()), 200


@api_bp.route('/cache/clear', methods=['POST'])
def clear_cache():
    """Clear cache"""
    cache.clear()
    return jsonify({'message': 'Cache cleared'}), 200
