from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class Student(db.Model):
    """Student Model for TCAS System"""
    __tablename__ = 'students'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False, index=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=False)
    student_id = db.Column(db.String(20), unique=True, nullable=False, index=True)
    
    # Scores
    thai_score = db.Column(db.Float, default=0.0)
    math_score = db.Column(db.Float, default=0.0)
    english_score = db.Column(db.Float, default=0.0)
    science_score = db.Column(db.Float, default=0.0)
    social_score = db.Column(db.Float, default=0.0)
    
    # GPA
    gpa = db.Column(db.Float, default=0.0)
    
    # Choices (JSON array)
    university_choices = db.Column(db.Text, default='[]')  # JSON string
    confirmed_choice = db.Column(db.String(255), nullable=True)
    
    # Status
    status = db.Column(db.String(50), default='registered')  # registered, confirmed, withdrawn, admitted
    is_confirmed = db.Column(db.Boolean, default=False)
    is_withdrawn = db.Column(db.Boolean, default=False)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    confirmed_at = db.Column(db.DateTime, nullable=True)
    withdrawn_at = db.Column(db.DateTime, nullable=True)
    
    def __repr__(self):
        return f'<Student {self.name} ({self.student_id})>'
    
    def to_dict(self):
        """Convert to dictionary"""
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'student_id': self.student_id,
            'thai_score': self.thai_score,
            'math_score': self.math_score,
            'english_score': self.english_score,
            'science_score': self.science_score,
            'social_score': self.social_score,
            'gpa': self.gpa,
            'university_choices': json.loads(self.university_choices) if self.university_choices else [],
            'confirmed_choice': self.confirmed_choice,
            'status': self.status,
            'is_confirmed': self.is_confirmed,
            'is_withdrawn': self.is_withdrawn,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'confirmed_at': self.confirmed_at.isoformat() if self.confirmed_at else None,
            'withdrawn_at': self.withdrawn_at.isoformat() if self.withdrawn_at else None,
        }
    
    def calculate_total_score(self):
        """Calculate total score"""
        return self.thai_score + self.math_score + self.english_score + self.science_score + self.social_score
    
    def add_university_choice(self, university_name):
        """Add university choice"""
        choices = json.loads(self.university_choices) if self.university_choices else []
        if university_name not in choices:
            choices.append(university_name)
            self.university_choices = json.dumps(choices)
    
    def remove_university_choice(self, university_name):
        """Remove university choice"""
        choices = json.loads(self.university_choices) if self.university_choices else []
        if university_name in choices:
            choices.remove(university_name)
            self.university_choices = json.dumps(choices)
