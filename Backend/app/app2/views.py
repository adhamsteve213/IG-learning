from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.utils import timezone
from django.conf import settings

from rest_framework import status, viewsets, permissions, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.parsers import MultiPartParser, FormParser
from django.db import transaction

import cloudinary
# Configure Cloudinary SDK from CLOUDINARY_URL if available
cloudinary_url = getattr(settings, 'CLOUDINARY_URL', None)
if cloudinary_url:
    try:
        cloudinary.config(cloudinary_url=cloudinary_url)
    except Exception:
        pass

from .models import (
    UserProfile, OTPVerification, BiologyCambridge, BiologyEdexcel,
    ChemistryCambridge, ChemistryEdexcel, CombinedSciences, BiologyasCambridge,
    HomeworkSubmissions, QuizSubmissions, livesession, Announcement, recordings,
    Homework, Quiz
)
from .serializers import (
    UserSerializer, UserRegistrationSerializer, UserLoginSerializer,
    UserProfileSerializer, UserProfileDetailSerializer, UserProfileUpdateSerializer,
    OTPVerificationSerializer, ForgotPasswordSerializer, VerifyOTPSerializer,
    ResetPasswordSerializer, LoginResponseSerializer, ChangePasswordSerializer,
    ApproveUserSerializer, RejectUserSerializer,
    BiologyCambridgeSerializer, BiologyEdexcelSerializer, ChemistryCambridgeSerializer,
    ChemistryEdexcelSerializer, CombinedSciencesSerializer, BiologyasCambridgeSerializer,
    HomeworkSubmissionsSerializer, QuizSubmissionsSerializer, LiveSessionSerializer,
    AnnouncementSerializer, RecordingsSerializer, HomeworkSerializer, QuizSerializer
)


# ===== Authentication ViewSet =====

class AuthViewSet(viewsets.ViewSet):
    """ViewSet for user authentication"""
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['post'])
    def register(self, request):
        """Register a new user"""
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            UserProfile.objects.create(user=user, approval_status='pending', is_approved=False)
            
            admin_users = User.objects.filter(is_staff=True)
            admin_emails = [admin.email for admin in admin_users if admin.email]
            
            if admin_emails:
                subject = f"New User Registration - {user.username}"
                message = f"New user {user.username} ({user.email}) is waiting for approval."
                try:
                    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, admin_emails, fail_silently=False)
                except Exception as e:
                    print(f"Error sending admin notification: {str(e)}")
            
            return Response({'message': 'Registration successful! Pending admin approval.', 'user_id': user.id, 'username': user.username, 'email': user.email}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def login(self, request):
        """User login - only approved users can login"""
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            try:
                user_profile = user.profile
                if user_profile.approval_status == 'rejected':
                    return Response({'error': 'Your account has been rejected.', 'reason': user_profile.rejection_reason}, status=status.HTTP_403_FORBIDDEN)
                if user_profile.approval_status == 'pending':
                    return Response({'error': 'Your account is pending admin approval.'}, status=status.HTTP_403_FORBIDDEN)
                
                token, created = Token.objects.get_or_create(user=user)
                return Response({'message': 'Login successful!', 'token': token.key, 'user': UserSerializer(user).data}, status=status.HTTP_200_OK)
            except UserProfile.DoesNotExist:
                return Response({'error': 'User profile not found.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response(serializer.errors, status=status.HTTP_401_UNAUTHORIZED)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def logout(self, request):
        """User logout"""
        try:
            request.user.auth_token.delete()
            return Response({'message': 'Logout successful!'}, status=status.HTTP_200_OK)
        except:
            return Response({'error': 'Logout failed.'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def change_password(self, request):
        """Change user password"""
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({'error': 'Old password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            Token.objects.filter(user=user).delete()
            token = Token.objects.create(user=user)
            return Response({'message': 'Password changed successfully!', 'token': token.key}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ===== User Profile ViewSet =====

class UserProfileViewSet(viewsets.ModelViewSet):
    """ViewSet for user profile management"""
    queryset = UserProfile.objects.all()
    serializer_class = UserProfileDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__username', 'user__email', 'approval_status']
    ordering_fields = ['created_at', 'approval_status']
    ordering = ['-created_at']

    def get_permissions(self):
        """
        Restrict CRUD operations to admin users only.
        Regular users can only view their own profile.
        """
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'list']:
            return [permissions.IsAdminUser()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.action in ['list', 'retrieve', 'pending']:
            return UserProfileDetailSerializer
        return UserProfileUpdateSerializer

    def get_queryset(self):
        if self.request.user.is_staff:
            return UserProfile.objects.all()
        return UserProfile.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAdminUser])
    def pending(self, request):
        """Get all pending users"""
        pending_profiles = UserProfile.objects.filter(approval_status='pending')
        serializer = self.get_serializer(pending_profiles, many=True)
        return Response({'count': pending_profiles.count(), 'results': serializer.data})

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def approve(self, request, pk=None):
        """Approve a user - allow any staff user to perform this action."""
        if not request.user or not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        profile = self.get_object()
        if profile.approval_status == 'approved':
            return Response({'message': 'User is already approved.'}, status=status.HTTP_400_BAD_REQUEST)

        profile.approval_status = 'approved'
        profile.is_approved = True
        profile.approved_by = request.user
        profile.approved_at = timezone.now()
        profile.save()

        subject = "Your Account Has Been Approved!"
        message = f"Hello {getattr(profile.user, 'first_name', '') or getattr(profile.user, 'username', '')},\n\nYour account has been approved!"
        try:
            send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [profile.user.email], fail_silently=False)
        except Exception as e:
            print(f"Error sending approval email: {str(e)}")

        serializer = UserProfileDetailSerializer(profile)
        return Response({'message': 'User approved successfully!', 'profile': serializer.data}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def reject(self, request, pk=None):
        """Reject a user - allow any staff user to perform this action."""
        if not request.user or not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        profile = self.get_object()
        serializer = RejectUserSerializer(data=request.data)

        if serializer.is_valid():
            rejection_reason = serializer.validated_data.get('rejection_reason', 'Not specified')
            if profile.approval_status == 'rejected':
                return Response({'message': 'User is already rejected.'}, status=status.HTTP_400_BAD_REQUEST)

            profile.approval_status = 'rejected'
            profile.is_approved = False
            profile.approved_by = request.user
            profile.rejection_reason = rejection_reason
            profile.approved_at = timezone.now()
            profile.save()

            subject = "Your Account Registration Has Been Rejected"
            message = f"Hello {getattr(profile.user, 'first_name', '') or getattr(profile.user, 'username', '')},\n\nUnfortunately, your account has been rejected.\n\nReason: {rejection_reason}"
            try:
                send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [profile.user.email], fail_silently=False)
            except Exception as e:
                print(f"Error sending rejection email: {str(e)}")

            serializer = UserProfileDetailSerializer(profile)
            return Response({'message': 'User rejected successfully!', 'profile': serializer.data}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def set_role(self, request, pk=None):
        """Set the user's role (admin/student) by toggling `is_staff` on the User."""
        if not request.user or not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        profile = self.get_object()
        is_staff = bool(request.data.get('is_staff', False))
        user = profile.user
        user.is_staff = is_staff
        user.save()
        serializer = UserProfileDetailSerializer(profile)
        return Response({'message': 'Role updated', 'profile': serializer.data}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def set_subjects(self, request, pk=None):
        """Assign specific subjects/courses to the user.

        Expected payload: keys are course identifiers and values are lists of course IDs or names.
        Examples: 
          - By ID: {"biology_cambridge": [1,2], "chemistry_cambridge": [3]}
          - By name: {"biology_cambridge": ["Biology Cambridge Course 1", "Biology Cambridge Course 2"]}
          - Mixed: {"biology_cambridge": [1, "Biology Cambridge Course 2"]}
        """
        if not request.user or not request.user.is_authenticated or not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)

        profile = self.get_object()
        user = profile.user
        
        print('=== SET_SUBJECTS BACKEND DEBUG ===')
        print(f'Profile ID: {pk}')
        print(f'Profile: {profile}')
        print(f'User ID: {user.id}')
        print(f'User: {user.username}')
        print(f'Request data: {request.data}')

        # Mapping between payload keys and model classes
        model_map = {
            'biology_cambridge': BiologyCambridge,
            'biology_edexcel': BiologyEdexcel,
            'chemistry_cambridge': ChemistryCambridge,
            'chemistry_edexcel': ChemistryEdexcel,
            'combined_sciences': CombinedSciences,
            'biology_as_cambridge': BiologyasCambridge,
        }

        data = request.data or {}
        print(f'Processing {len(model_map)} subjects...')
        
        # For each mapped model, update assigned_to_users M2M to include this user for specified ids
        for key, model_cls in model_map.items():
            items = data.get(key, None)
            total_courses = model_cls.objects.count()
            print(f'\n[{key}] Total courses in DB: {total_courses}')
            
            if items is None:
                # if not provided, skip changing this model
                print(f'  Skipping (not in payload)')
                continue
            
            # Handle special case: 'all' assigns all courses in that subject
            if items == 'all':
                # Assign all courses of this subject to the user
                courses_assigned = []
                all_courses = list(model_cls.objects.all())
                for course in all_courses:
                    course.assigned_to_users.add(user)
                    courses_assigned.append(f'{course.title} (ID:{course.id})')
                print(f'  ✓ Assigned {len(courses_assigned)} courses to user {user.id} ({user.username})')
                if courses_assigned:
                    print(f'  Courses: {", ".join(courses_assigned[:3])}{"..." if len(courses_assigned) > 3 else ""}')
                continue
            
            # Handle empty list: remove all assignments for this subject
            if isinstance(items, list) and len(items) == 0:
                courses_removed = []
                all_courses = list(model_cls.objects.all())
                for course in all_courses:
                    course.assigned_to_users.remove(user)
                    courses_removed.append(course.title)
                print(f'  ✓ Removed {len(courses_removed)} courses from user {user.id} ({user.username})')
                continue
            
            ids_list = []
            # Convert items (can be IDs or names) to a list of course IDs
            if isinstance(items, list):
                for item in items:
                    if isinstance(item, int):
                        # It's an ID
                        ids_list.append(item)
                    elif isinstance(item, str):
                        # It's a name - try to find the course by title
                        try:
                            course = model_cls.objects.get(title=item)
                            ids_list.append(course.id)
                        except model_cls.DoesNotExist:
                            # Course not found by name, try as ID
                            try:
                                ids_list.append(int(item))
                            except ValueError:
                                pass  # Skip if neither ID nor valid name

            # Remove user from all courses of this model that are not in ids_list
            model_qs = model_cls.objects.all()
            for course in model_qs:
                if course.id in ids_list:
                    course.assigned_to_users.add(user)
                else:
                    course.assigned_to_users.remove(user)

        serializer = UserProfileDetailSerializer(profile)
        return Response({'message': 'Subjects updated', 'profile': serializer.data}, status=status.HTTP_200_OK)

    def create(self, request, *args, **kwargs):
        """Admin: Create a new user with associated profile"""
        if not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)
        
        # Extract user creation data
        username = request.data.get('username')
        email = request.data.get('email')
        first_name = request.data.get('first_name', '')
        last_name = request.data.get('last_name', '')
        password = request.data.get('password', 'DefaultPass123!')
        approval_status = request.data.get('approval_status', 'approved')
        is_staff = request.data.get('is_staff', False)
        
        if not username or not email:
            return Response({'error': 'Username and email are required.'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Create Django User
            user = User.objects.create_user(
                username=username,
                email=email,
                first_name=first_name,
                last_name=last_name,
                password=password,
                is_staff=is_staff
            )
            
            # Create UserProfile
            profile = UserProfile.objects.create(
                user=user,
                approval_status=approval_status,
                is_approved=(approval_status == 'approved'),
                approved_by=request.user if approval_status == 'approved' else None,
                approved_at=timezone.now() if approval_status == 'approved' else None
            )
            
            serializer = UserProfileDetailSerializer(profile)
            return Response({'message': 'User created successfully!', 'profile': serializer.data}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def update(self, request, *args, **kwargs):
        """Admin: Update user profile"""
        if not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)
        
        profile = self.get_object()
        user = profile.user
        
        # Update user fields
        if 'first_name' in request.data:
            user.first_name = request.data['first_name']
        if 'last_name' in request.data:
            user.last_name = request.data['last_name']
        if 'email' in request.data:
            user.email = request.data['email']
        if 'is_staff' in request.data:
            user.is_staff = request.data['is_staff']
        user.save()
        
        # Update profile fields
        if 'approval_status' in request.data:
            profile.approval_status = request.data['approval_status']
            profile.is_approved = (request.data['approval_status'] == 'approved')
        if 'rejection_reason' in request.data:
            profile.rejection_reason = request.data['rejection_reason']
        
        profile.save()
        
        serializer = UserProfileDetailSerializer(profile)
        return Response({'message': 'User updated successfully!', 'profile': serializer.data}, status=status.HTTP_200_OK)

    def destroy(self, request, *args, **kwargs):
        """Admin: Delete a user and their profile"""
        if not request.user.is_staff:
            return Response({'error': 'Admin privileges required.'}, status=status.HTTP_403_FORBIDDEN)
        
        profile = self.get_object()
        username = profile.user.username
        
        try:
            profile.user.delete()  # This will cascade delete the profile
            return Response({'message': f'User {username} deleted successfully!'}, status=status.HTTP_204_NO_CONTENT)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


# ===== Password Reset ViewSet =====

class PasswordResetViewSet(viewsets.ViewSet):
    """ViewSet for password reset with OTP"""
    permission_classes = [permissions.AllowAny]

    @action(detail=False, methods=['post'])
    def forgot_password(self, request):
        """Request OTP for password reset"""
        serializer = ForgotPasswordSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            try:
                user = User.objects.get(email=email)
                otp_obj = OTPVerification.create_otp(user, email)
                subject = "Password Reset OTP"
                message = f"Your OTP is: {otp_obj.otp}\n\nValid for 10 minutes."
                # Send email via SMTP - will raise exception if it fails
                send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [email], fail_silently=False)
                return Response({'message': 'OTP sent to your email. Valid for 10 minutes.', 'email': email}, status=status.HTTP_200_OK)
            except User.DoesNotExist:
                return Response({'message': 'If an account exists with this email, an OTP has been sent.'}, status=status.HTTP_200_OK)
            except Exception as e:
                return Response({'error': f'Failed to send email: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def verify_otp(self, request):
        """Verify OTP"""
        serializer = VerifyOTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = serializer.validated_data['otp']
            try:
                user = User.objects.get(email=email)
                otp_obj = user.otp_verification
                if not otp_obj.is_valid():
                    return Response({'error': 'OTP has expired. Please request a new one.'}, status=status.HTTP_400_BAD_REQUEST)
                if otp_obj.otp != otp:
                    return Response({'error': 'Invalid OTP.'}, status=status.HTTP_401_UNAUTHORIZED)
                otp_obj.is_verified = True
                otp_obj.save()
                return Response({'message': 'OTP verified successfully. You can now reset your password.', 'email': email}, status=status.HTTP_200_OK)
            except User.DoesNotExist:
                return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
            except OTPVerification.DoesNotExist:
                return Response({'error': 'No OTP request found for this email.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'])
    def reset_password(self, request):
        """Reset password with verified OTP"""
        serializer = ResetPasswordSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            otp = serializer.validated_data['otp']
            new_password = serializer.validated_data['new_password']
            try:
                user = User.objects.get(email=email)
                otp_obj = user.otp_verification
                if otp_obj.otp != otp:
                    return Response({'error': 'Invalid OTP.'}, status=status.HTTP_401_UNAUTHORIZED)
                if not otp_obj.is_verified:
                    return Response({'error': 'OTP has not been verified yet.'}, status=status.HTTP_400_BAD_REQUEST)
                if not otp_obj.is_valid():
                    return Response({'error': 'OTP has expired.'}, status=status.HTTP_400_BAD_REQUEST)
                user.set_password(new_password)
                user.save()
                otp_obj.delete()
                return Response({'message': 'Password reset successfully! You can now login with your new password.', 'email': email}, status=status.HTTP_200_OK)
            except User.DoesNotExist:
                return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
            except OTPVerification.DoesNotExist:
                return Response({'error': 'No OTP request found for this email.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ===== Course ViewSets =====

class BiologyCambridgeViewSet(viewsets.ModelViewSet):
    """ViewSet for Biology Cambridge courses"""
    queryset = BiologyCambridge.objects.all()
    serializer_class = BiologyCambridgeSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        """Filter courses based on user assignment"""
        if self.request.user.is_staff:
            return BiologyCambridge.objects.all()
        return BiologyCambridge.objects.filter(assigned_to_users=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def assign_to_user(self, request, pk=None):
        """Admin: Assign course to a user"""
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.add(user)
            return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def remove_from_user(self, request, pk=None):
        """Admin: Remove course from a user"""
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.remove(user)
            return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class BiologyEdexcelViewSet(viewsets.ModelViewSet):
    """ViewSet for Biology Edexcel courses"""
    queryset = BiologyEdexcel.objects.all()
    serializer_class = BiologyEdexcelSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return BiologyEdexcel.objects.all()
        return BiologyEdexcel.objects.filter(assigned_to_users=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def assign_to_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.add(user)
            return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def remove_from_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.remove(user)
            return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class ChemistryCambridgeViewSet(viewsets.ModelViewSet):
    """ViewSet for Chemistry Cambridge courses"""
    queryset = ChemistryCambridge.objects.all()
    serializer_class = ChemistryCambridgeSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return ChemistryCambridge.objects.all()
        return ChemistryCambridge.objects.filter(assigned_to_users=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def assign_to_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.add(user)
            return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def remove_from_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.remove(user)
            return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class ChemistryEdexcelViewSet(viewsets.ModelViewSet):
    """ViewSet for Chemistry Edexcel courses"""
    queryset = ChemistryEdexcel.objects.all()
    serializer_class = ChemistryEdexcelSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return ChemistryEdexcel.objects.all()
        return ChemistryEdexcel.objects.filter(assigned_to_users=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def assign_to_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.add(user)
            return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def remove_from_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.remove(user)
            return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class CombinedSciencesViewSet(viewsets.ModelViewSet):
    """ViewSet for Combined Sciences courses"""
    queryset = CombinedSciences.objects.all()
    serializer_class = CombinedSciencesSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return CombinedSciences.objects.all()
        return CombinedSciences.objects.filter(assigned_to_users=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def assign_to_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.add(user)
            return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def remove_from_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.remove(user)
            return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class BiologyasCambridgeViewSet(viewsets.ModelViewSet):
    """ViewSet for Biology AS Cambridge courses"""
    queryset = BiologyasCambridge.objects.all()
    serializer_class = BiologyasCambridgeSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return BiologyasCambridge.objects.all()
        return BiologyasCambridge.objects.filter(assigned_to_users=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def assign_to_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.add(user)
            return Response({'message': f'Course assigned to {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def remove_from_user(self, request, pk=None):
        course = self.get_object()
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            course.assigned_to_users.remove(user)
            return Response({'message': f'Course removed from {user.username}'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


# ===== Submission ViewSets =====

class HomeworkSubmissionsViewSet(viewsets.ModelViewSet):
    """ViewSet for homework submissions"""
    serializer_class = HomeworkSubmissionsSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__username', 'title']
    ordering_fields = ['submitted_at', 'Grades']
    ordering = ['-submitted_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return HomeworkSubmissions.objects.all()
        return HomeworkSubmissions.objects.filter(user=self.request.user)

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAdminUser])
    def set_grade(self, request, pk=None):
        submission = self.get_object()
        grade = request.data.get('Grades')
        if grade is None:
            return Response({'error': 'Grades is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            submission.Grades = grade
            submission.save()
            serializer = self.get_serializer(submission)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as exc:
            return Response({'error': str(exc)}, status=status.HTTP_400_BAD_REQUEST)


class QuizSubmissionsViewSet(viewsets.ModelViewSet):
    """ViewSet for quiz submissions"""
    serializer_class = QuizSubmissionsSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['user__username', 'title']
    ordering_fields = ['submitted_at', 'Scores']
    ordering = ['-submitted_at']

    def get_queryset(self):
        if self.request.user.is_staff:
            return QuizSubmissions.objects.all()
        return QuizSubmissions.objects.filter(user=self.request.user)


# ===== Live Session ViewSet =====

class LiveSessionViewSet(viewsets.ModelViewSet):
    """ViewSet for live sessions"""
    serializer_class = LiveSessionSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'subject']
    ordering_fields = ['scheduled_time', 'scheduled_at', 'created_at']
    ordering = ['-scheduled_at']

    def get_queryset(self):
        subject = self.request.query_params.get('subject', None)
        queryset = livesession.objects.all()
        if subject:
            queryset = queryset.filter(subject=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)


# ===== Announcement ViewSet =====

class AnnouncementViewSet(viewsets.ModelViewSet):
    """ViewSet for announcements"""
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def get_permissions(self):
        """Allow any user to view, only admin can create/edit/delete"""
        if self.action == 'list' or self.action == 'retrieve':
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]


# ===== Recording Requests ViewSet =====

class RecordingsViewSet(viewsets.ModelViewSet):
    """ViewSet for recording uploads and requests"""
    serializer_class = RecordingsSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'subject', 'user__username']
    ordering_fields = ['requested_at']
    ordering = ['-requested_at']

    def get_queryset(self):
        subject = self.request.query_params.get('subject', None)
        queryset = recordings.objects.all()
        if subject:
            queryset = queryset.filter(subject=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class HomeworkViewSet(viewsets.ModelViewSet):
    """ViewSet for homework uploads"""
    serializer_class = HomeworkSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'subject']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        subject = self.request.query_params.get('subject', None)
        queryset = Homework.objects.all()
        if subject:
            queryset = queryset.filter(subject=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    def create(self, request, *args, **kwargs):
        """Create a homework ensuring the uploader is set and errors are handled.

        Only authenticated users can create; prefer admin users for uploader actions.
        Wrap save in a DB transaction and return clear error messages on failure.
        """
        if not request.user or not request.user.is_authenticated:
            return Response({'detail': 'Authentication credentials were not provided.'}, status=status.HTTP_401_UNAUTHORIZED)

        # Optionally restrict creation to admin/staff users. If you want all authenticated users
        # to be able to create, remove the following check.
        if not request.user.is_staff:
            return Response({'detail': 'Only admin users can create homework.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                serializer.save(uploaded_by=request.user)
        except Exception as e:
            return Response({'detail': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]


class QuizViewSet(viewsets.ModelViewSet):
    """ViewSet for quiz uploads"""
    serializer_class = QuizSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'subject']
    ordering_fields = ['created_at']
    ordering = ['-created_at']

    def get_queryset(self):
        subject = self.request.query_params.get('subject', None)
        queryset = Quiz.objects.all()
        if subject:
            queryset = queryset.filter(subject=subject)
        return queryset

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated()]
