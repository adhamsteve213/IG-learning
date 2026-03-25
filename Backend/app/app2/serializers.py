from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import (
    UserProfile, OTPVerification, BiologyCambridge, BiologyEdexcel,
    ChemistryCambridge, ChemistryEdexcel, CombinedSciences, BiologyasCambridge,
    HomeworkSubmissions, QuizSubmissions, livesession, Announcement, recordings,
    Homework, Quiz
)


# ===== User Serializers =====

class UserSerializer(serializers.ModelSerializer):
    """Basic user serializer"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'is_superuser']
        read_only_fields = ['id']


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        style={'input_type': 'password'},
        min_length=8
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        min_length=8
    )
    email = serializers.EmailField(required=True)
    first_name = serializers.CharField(required=False, allow_blank=True)
    last_name = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already taken.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email is already registered.")
        return value

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({
                'password': "Passwords do not match."
            })
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(**validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    username = serializers.CharField()
    password = serializers.CharField(
        style={'input_type': 'password'},
        write_only=True
    )

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            raise serializers.ValidationError("Username and password are required.")

        user = authenticate(username=username, password=password)

        if not user:
            raise serializers.ValidationError("Invalid username or password.")

        data['user'] = user
        return data


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for changing password"""
    old_password = serializers.CharField(write_only=True, required=True)
    new_password = serializers.CharField(
        write_only=True, 
        required=True, 
        min_length=8
    )
    confirm_password = serializers.CharField(
        write_only=True, 
        required=True,
        min_length=8
    )

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({
                'new_password': "Passwords do not match."
            })
        return data


# ===== UserProfile Serializers =====

class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile"""
    user = UserSerializer(read_only=True)
    approved_by_username = serializers.CharField(source='approved_by.username', read_only=True, allow_null=True)

    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'approval_status', 'is_approved', 'approved_by_username', 
                  'rejection_reason', 'approved_at', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at', 'approved_at', 'approved_by_username']


class UserProfileDetailSerializer(serializers.ModelSerializer):
    """Detailed user profile serializer"""
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    is_staff = serializers.BooleanField(source='user.is_staff', read_only=True)
    approved_by = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = UserProfile
        fields = ['id', 'user_id', 'username', 'email', 'first_name', 'last_name', 'is_staff',
                  'approval_status', 'is_approved', 'approved_by', 'rejection_reason',
                  'approved_at', 'created_at']
        read_only_fields = ['id', 'created_at', 'approved_at']


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user profile approval status"""
    rejection_reason = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = UserProfile
        fields = ['approval_status', 'rejection_reason']


# ===== OTP Serializers =====

class OTPVerificationSerializer(serializers.ModelSerializer):
    """Serializer for OTP verification"""
    class Meta:
        model = OTPVerification
        fields = ['email', 'is_verified', 'created_at', 'expires_at']
        read_only_fields = ['created_at', 'expires_at']


class ForgotPasswordSerializer(serializers.Serializer):
    """Serializer for forgot password request"""
    email = serializers.EmailField(required=True)


class VerifyOTPSerializer(serializers.Serializer):
    """Serializer for OTP verification"""
    email = serializers.EmailField(required=True)
    otp = serializers.CharField(required=True, max_length=6, min_length=6)


class ResetPasswordSerializer(serializers.Serializer):
    """Serializer for password reset"""
    email = serializers.EmailField(required=True)
    otp = serializers.CharField(required=True, max_length=6, min_length=6)
    new_password = serializers.CharField(
        write_only=True,
        required=True,
        min_length=8
    )
    confirm_password = serializers.CharField(
        write_only=True,
        required=True,
        min_length=8
    )

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError({
                'new_password': "Passwords do not match."
            })
        return data


# ===== Login Response Serializer =====

class LoginResponseSerializer(serializers.Serializer):
    """Serializer for login response"""
    message = serializers.CharField()
    token = serializers.CharField()
    user = UserSerializer()


# ===== Approval Action Serializers =====

class ApproveUserSerializer(serializers.Serializer):
    """Serializer for approving user"""
    pass  # No additional fields needed


# ===== Course/Subject Serializers =====

class BiologyCambridgeSerializer(serializers.ModelSerializer):
    """Serializer for Biology Cambridge courses"""
    creator_details = UserSerializer(source='creator', read_only=True)
    assigned_to_users = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = BiologyCambridge
        fields = ['id', 'title', 'creator', 'creator_details', 'assigned_to_users', 'video', 'thumbnail', 
                  'homework', 'description', 'link', 'quizzes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class BiologyEdexcelSerializer(serializers.ModelSerializer):
    """Serializer for Biology Edexcel courses"""
    creator_details = UserSerializer(source='creator', read_only=True)
    assigned_to_users = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = BiologyEdexcel
        fields = ['id', 'title', 'creator', 'creator_details', 'assigned_to_users', 'video', 'thumbnail',
                  'homework', 'description', 'link', 'quizzes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class ChemistryCambridgeSerializer(serializers.ModelSerializer):
    """Serializer for Chemistry Cambridge courses"""
    creator_details = UserSerializer(source='creator', read_only=True)
    assigned_to_users = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = ChemistryCambridge
        fields = ['id', 'title', 'creator', 'creator_details', 'assigned_to_users', 'video', 'thumbnail',
                  'homework', 'description', 'link', 'quizzes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class ChemistryEdexcelSerializer(serializers.ModelSerializer):
    """Serializer for Chemistry Edexcel courses"""
    creator_details = UserSerializer(source='creator', read_only=True)
    assigned_to_users = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = ChemistryEdexcel
        fields = ['id', 'title', 'creator', 'creator_details', 'assigned_to_users', 'video', 'thumbnail',
                  'homework', 'description', 'link', 'quizzes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class CombinedSciencesSerializer(serializers.ModelSerializer):
    """Serializer for Combined Sciences courses"""
    creator_details = UserSerializer(source='creator', read_only=True)
    assigned_to_users = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = CombinedSciences
        fields = ['id', 'title', 'creator', 'creator_details', 'assigned_to_users', 'video', 'thumbnail',
                  'homework', 'description', 'link', 'quizzes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class BiologyasCambridgeSerializer(serializers.ModelSerializer):
    """Serializer for Biology AS Cambridge courses"""
    creator_details = UserSerializer(source='creator', read_only=True)
    assigned_to_users = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = BiologyasCambridge
        fields = ['id', 'title', 'creator', 'creator_details', 'assigned_to_users', 'video', 'thumbnail',
                  'homework', 'description', 'link', 'quizzes', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


# ===== Submission Serializers =====

class HomeworkSubmissionsSerializer(serializers.ModelSerializer):
    """Serializer for homework submissions"""
    user_details = UserSerializer(source='user', read_only=True)
    
    class Meta:
        model = HomeworkSubmissions
        fields = ['id', 'user', 'user_details', 'BiologyasCambridge', 'BiologyCambridge',
                  'BiologyEdexcel', 'ChemistryCambridge', 'ChemistryEdexcel', 
                  'CombinedSciences', 'Grades', 'title', 'submission_file', 'submitted_at']
        read_only_fields = ['id', 'submitted_at']
        extra_kwargs = {
            'Grades': {'required': False},
            'user': {'required': False},
        }


class QuizSubmissionsSerializer(serializers.ModelSerializer):
    """Serializer for quiz submissions"""
    user_details = UserSerializer(source='user', read_only=True)
    
    class Meta:
        model = QuizSubmissions
        fields = ['id', 'user', 'user_details', 'BiologyasCambridge', 'BiologyCambridge',
                  'BiologyEdexcel', 'ChemistryCambridge', 'ChemistryEdexcel',
                  'CombinedSciences', 'Scores', 'title', 'submission_file', 'submitted_at']
        read_only_fields = ['id', 'submitted_at']


# ===== Live Session & Announcement Serializers =====

class LiveSessionSerializer(serializers.ModelSerializer):
    """Serializer for live sessions"""
    creator_details = UserSerializer(source='creator', read_only=True)
    
    class Meta:
        model = livesession
        fields = ['id', 'title', 'creator', 'creator_details', 'subject', 'description',
                  'meeting_link', 'session_link', 'scheduled_time', 'scheduled_at',
                  'BiologyasCambridge', 'BiologyCambridge', 'BiologyEdexcel', 
                  'ChemistryCambridge', 'ChemistryEdexcel', 'CombinedSciences',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'creator', 'created_at', 'updated_at']


class AnnouncementSerializer(serializers.ModelSerializer):
    """Serializer for announcements"""
    
    class Meta:
        model = Announcement
        fields = ['id', 'title', 'image', 'content', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


# ===== Recording Requests Serializer =====

class HomeworkSerializer(serializers.ModelSerializer):
    """Serializer for homework uploads"""
    uploaded_by_details = UserSerializer(source='uploaded_by', read_only=True)
    file = serializers.FileField(required=False, allow_null=True)
    
    class Meta:
        model = Homework
        fields = ['id', 'title', 'description', 'subject', 'file', 'uploaded_by', 
                  'uploaded_by_details', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uploaded_by', 'uploaded_by_details', 'created_at', 'updated_at']


class QuizSerializer(serializers.ModelSerializer):
    """Serializer for quiz uploads"""
    uploaded_by_details = UserSerializer(source='uploaded_by', read_only=True)
    file = serializers.FileField(required=False, allow_null=True)
    
    class Meta:
        model = Quiz
        fields = ['id', 'title', 'description', 'subject', 'file', 'uploaded_by',
                  'uploaded_by_details', 'created_at', 'updated_at']
        read_only_fields = ['id', 'uploaded_by', 'uploaded_by_details', 'created_at', 'updated_at']


class RecordingsSerializer(serializers.ModelSerializer):
    """Serializer for recording requests"""
    user_details = UserSerializer(source='user', read_only=True)
    video_file = serializers.FileField(required=False, allow_null=True)
    
    class Meta:
        model = recordings
        fields = ['id', 'title', 'description', 'subject', 'video_link', 'video_file', 'user', 
                  'user_details', 'BiologyasCambridge', 'BiologyCambridge',
                  'BiologyEdexcel', 'ChemistryCambridge', 'ChemistryEdexcel',
                  'CombinedSciences', 'requested_at']
        read_only_fields = ['id', 'user', 'user_details', 'requested_at']


class RejectUserSerializer(serializers.Serializer):
    """Serializer for rejecting user"""
    rejection_reason = serializers.CharField(required=False, allow_blank=True)
