from django.db import models
from cloudinary.models import CloudinaryField
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
import random
import string

# Create your models here.

class UserProfile(models.Model):
    """Extended User profile with admin approval status"""
    APPROVAL_STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    approval_status = models.CharField(
        max_length=10, 
        choices=APPROVAL_STATUS_CHOICES, 
        default='pending'
    )
    is_approved = models.BooleanField(default=False)  # For easier queries
    approved_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='approved_users'
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "User Profile"
        verbose_name_plural = "User Profiles"

    def __str__(self):
        return f"{self.user.username} - {self.approval_status}"


class OTPVerification(models.Model):
    """Model to store OTP for password reset"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='otp_verification')
    otp = models.CharField(max_length=6)
    email = models.EmailField()
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        verbose_name = "OTP Verification"
        verbose_name_plural = "OTP Verifications"

    def __str__(self):
        return f"{self.user.username} - OTP"

    def is_valid(self):
        """Check if OTP is still valid and not verified"""
        return not self.is_verified and timezone.now() < self.expires_at

    @staticmethod
    def generate_otp():
        """Generate a 6-digit random OTP"""
        return ''.join(random.choices(string.digits, k=6))

    @staticmethod
    def create_otp(user, email):
        """Create or update OTP for user"""
        otp_code = OTPVerification.generate_otp()
        expires_at = timezone.now() + timedelta(minutes=10)  # OTP valid for 10 minutes
        
        otp_obj, created = OTPVerification.objects.update_or_create(
            user=user,
            defaults={
                'otp': otp_code,
                'email': email,
                'is_verified': False,
                'expires_at': expires_at
            }
        )
        return otp_obj

class BiologyCambridge(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    assigned_to_users = models.ManyToManyField(User, blank=True, related_name='biology_cambridge_courses')
    video = CloudinaryField(
        resource_type='video',
        folder='biology_cambridge_records/videos'
        )
    thumbnail = CloudinaryField(
        resource_type='image',
        folder='biology_cambridge_records/thumbnails'
        )
    homework = CloudinaryField(
        resource_type='raw',
        folder='biology_cambridge_records/homeworks'
        )
    description = models.TextField(blank=True, null=True, max_length=500)
    link = models.URLField(max_length=500, blank=True)
    quizzes = CloudinaryField(
        resource_type='raw',
        folder='biology_cambridge_records/quizzes'
        )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title  
class BiologyEdexcel(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    assigned_to_users = models.ManyToManyField(User, blank=True, related_name='biology_edexcel_courses')
    video = CloudinaryField(
        resource_type='video',
        folder='biology_edexcel_records/videos'
        )
    thumbnail = CloudinaryField(
        resource_type='image',
        folder='biology_edexcel_records/thumbnails'
        )
    homework = CloudinaryField(
        resource_type='raw',
        folder='biology_edexcel_records/homeworks'
        )
    link = models.URLField(max_length=500, blank=True)
    description = models.TextField(blank=True, null=True, max_length=500)
    quizzes = CloudinaryField(
        resource_type='raw',
        folder='biology_edexcel_records/quizzes'
        )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title 
class ChemistryCambridge(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    assigned_to_users = models.ManyToManyField(User, blank=True, related_name='chemistry_cambridge_courses')
    video = CloudinaryField(
        resource_type='video',
        folder='chemistry_cambridge_records/videos'
        )
    thumbnail = CloudinaryField(
        resource_type='image',
        folder='chemistry_cambridge_records/thumbnails'
        )
    homework = CloudinaryField(
        resource_type='raw',
        folder='chemistry_cambridge_records/homeworks'
        )
    description = models.TextField(blank=True, null=True, max_length=500)
    quizzes = CloudinaryField(
        resource_type='raw',
        folder='chemistry_cambridge_records/quizzes'
        )
    link = models.URLField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title
class ChemistryEdexcel(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    assigned_to_users = models.ManyToManyField(User, blank=True, related_name='chemistry_edexcel_courses')
    video = CloudinaryField(
        resource_type='video',
        folder='chemistry_edexcel_records/videos'
        )
    thumbnail = CloudinaryField(
        resource_type='image',
        folder='chemistry_edexcel_records/thumbnails'
        )
    homework = CloudinaryField(
        resource_type='raw',
        folder='chemistry_edexcel_records/homeworks'
        )
    link = models.URLField(max_length=500, blank=True)
    description = models.TextField(blank=True, null=True, max_length=500)
    quizzes = CloudinaryField(
        resource_type='raw',
        folder='chemistry_edexcel_records/quizzes'
        )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title

class CombinedSciences(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    assigned_to_users = models.ManyToManyField(User, blank=True, related_name='combined_sciences_courses')
    video = CloudinaryField(
        resource_type='video',
        folder='combined_sciences_records/videos'
        )
    thumbnail = CloudinaryField(
        resource_type='image',
        folder='combined_sciences_records/thumbnails'
        )
    homework = CloudinaryField(
        resource_type='raw',
        folder='combined_sciences_records/homeworks'
        )
    quizzes = CloudinaryField(
        resource_type='raw',
        folder='combined_sciences_records/quizzes'
        )
    link = models.URLField(max_length=500, blank=True)
    description = models.TextField(blank=True, null=True, max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title
class BiologyasCambridge(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    assigned_to_users = models.ManyToManyField(User, blank=True, related_name='biology_as_cambridge_courses')
    video = CloudinaryField(
        resource_type='video',
        folder='biology_as_cambridge_records/videos'
        )
    thumbnail = CloudinaryField(
        resource_type='image',
        folder='biology_as_cambridge_records/thumbnails'
        )
    homework = CloudinaryField(
        resource_type='raw',
        folder='biology_as_cambridge_records/homeworks'
        )
    quizzes = CloudinaryField(
        resource_type='raw',
        folder='biology_as_cambridge_records/quizzes'
        )
    description = models.TextField(blank=True, null=True, max_length=500)
    link = models.URLField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title

class HomeworkSubmissions(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    BiologyasCambridge = models.ForeignKey(BiologyasCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyCambridge = models.ForeignKey(BiologyCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyEdexcel = models.ForeignKey(BiologyEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryCambridge = models.ForeignKey(ChemistryCambridge, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryEdexcel = models.ForeignKey(ChemistryEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    CombinedSciences = models.ForeignKey(CombinedSciences, on_delete=models.CASCADE, null=True, blank=True)
    Grades = models.DecimalField(max_digits=5, decimal_places=2)
    title = models.CharField(max_length=200)
    submission_file = CloudinaryField(
        resource_type='raw',
        folder='homework_submissions/files'
        )
    submitted_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return f"{self.user.username} - {self.title}"

class QuizSubmissions(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    BiologyasCambridge = models.ForeignKey(BiologyasCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyCambridge = models.ForeignKey(BiologyCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyEdexcel = models.ForeignKey(BiologyEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryCambridge = models.ForeignKey(ChemistryCambridge, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryEdexcel = models.ForeignKey(ChemistryEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    CombinedSciences = models.ForeignKey(CombinedSciences, on_delete=models.CASCADE, null=True, blank=True)
    Scores = models.DecimalField(max_digits=5, decimal_places=2)
    title = models.CharField(max_length=200)
    submission_file = CloudinaryField(
        resource_type='raw',
        folder='quiz_submissions/files'
        )
    submitted_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return f"{self.user.username} - {self.title}"
    
class livesession(models.Model):
    title = models.CharField(max_length=200)
    creator = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    subject = models.CharField(max_length=100, blank=True)
    BiologyasCambridge = models.ForeignKey(BiologyasCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyCambridge = models.ForeignKey(BiologyCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyEdexcel = models.ForeignKey(BiologyEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryCambridge = models.ForeignKey(ChemistryCambridge, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryEdexcel = models.ForeignKey(ChemistryEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    CombinedSciences = models.ForeignKey(CombinedSciences, on_delete=models.CASCADE, null=True, blank=True)
    session_link = models.URLField(max_length=500, blank=True)
    meeting_link = models.URLField(max_length=500, blank=True)
    description = models.TextField(blank=True, null=True, max_length=500)
    scheduled_at = models.DateTimeField(null=True, blank=True)
    scheduled_time = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return self.title

class Announcement(models.Model):
    title = models.CharField(max_length=200)
    image = CloudinaryField(
        resource_type='image',
        folder='announcements/images'
        )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

class Homework(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    subject = models.CharField(max_length=100)
    file = CloudinaryField(
        resource_type='raw',
        folder='homeworks/files',
        blank=True,
        null=True
    )
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.subject}"

class Quiz(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    subject = models.CharField(max_length=100)
    file = CloudinaryField(
        resource_type='raw',
        folder='quizzes/files',
        blank=True,
        null=True
    )
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.subject}"

class recordings(models.Model):
    title = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    subject = models.CharField(max_length=100, blank=True)
    video_link = models.URLField(max_length=500, blank=True)
    video_file = CloudinaryField(
        resource_type='video',
        folder='recordings/videos',
        blank=True,
        null=True
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    BiologyasCambridge = models.ForeignKey(BiologyasCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyCambridge = models.ForeignKey(BiologyCambridge, on_delete=models.CASCADE, null=True, blank=True)
    BiologyEdexcel = models.ForeignKey(BiologyEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryCambridge = models.ForeignKey(ChemistryCambridge, on_delete=models.CASCADE, null=True, blank=True)
    ChemistryEdexcel = models.ForeignKey(ChemistryEdexcel, on_delete=models.CASCADE, null=True, blank=True)
    CombinedSciences = models.ForeignKey(CombinedSciences, on_delete=models.CASCADE, null=True, blank=True)
    requested_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title or 'Recording'} - {self.subject or 'No Subject'}"