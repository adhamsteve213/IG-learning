from django.contrib import admin
from .models import (
    BiologyCambridge, BiologyEdexcel, ChemistryCambridge, ChemistryEdexcel,
    CombinedSciences, BiologyasCambridge, HomeworkSubmissions, QuizSubmissions,
    livesession, Announcement, recordings, UserProfile, OTPVerification,
    Homework, Quiz
)

# Register existing models
@admin.register(BiologyCambridge)
class BiologyCambridgeAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'created_at')
    search_fields = ('title',)
    list_filter = ('created_at',)
    filter_horizontal = ('assigned_to_users',)

@admin.register(BiologyEdexcel)
class BiologyEdexcelAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'created_at')
    search_fields = ('title',)
    list_filter = ('created_at',)
    filter_horizontal = ('assigned_to_users',)

@admin.register(ChemistryCambridge)
class ChemistryCambridgeAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'created_at')
    search_fields = ('title',)
    list_filter = ('created_at',)
    filter_horizontal = ('assigned_to_users',)

@admin.register(ChemistryEdexcel)
class ChemistryEdexcelAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'created_at')
    search_fields = ('title',)
    list_filter = ('created_at',)
    filter_horizontal = ('assigned_to_users',)

@admin.register(CombinedSciences)
class CombinedSciencesAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'created_at')
    search_fields = ('title',)
    list_filter = ('created_at',)
    filter_horizontal = ('assigned_to_users',)

@admin.register(BiologyasCambridge)
class BiologyasCambridgeAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'created_at')
    search_fields = ('title',)
    list_filter = ('created_at',)
    filter_horizontal = ('assigned_to_users',)

@admin.register(HomeworkSubmissions)
class HomeworkSubmissionsAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'submitted_at', 'Grades')
    search_fields = ('title', 'user__username')
    list_filter = ('submitted_at',)

@admin.register(QuizSubmissions)
class QuizSubmissionsAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'submitted_at', 'Scores')
    search_fields = ('title', 'user__username')
    list_filter = ('submitted_at',)

@admin.register(livesession)
class LiveSessionAdmin(admin.ModelAdmin):
    list_display = ('title', 'creator', 'scheduled_at', 'created_at')
    search_fields = ('title',)
    list_filter = ('scheduled_at', 'created_at')

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ('title', 'created_at')
    search_fields = ('title', 'content')
    list_filter = ('created_at',)

@admin.register(recordings)
class RecordingsAdmin(admin.ModelAdmin):
    list_display = ('user', 'requested_at')
    search_fields = ('user__username',)
    list_filter = ('requested_at',)


@admin.register(Homework)
class HomeworkAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'uploaded_by', 'created_at')
    search_fields = ('title', 'subject', 'uploaded_by__username')
    list_filter = ('subject', 'created_at')
    readonly_fields = ('uploaded_by', 'created_at', 'updated_at')
    
    def save_model(self, request, obj, form, change):
        if not change:
            obj.uploaded_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'subject', 'uploaded_by', 'created_at')
    search_fields = ('title', 'subject', 'uploaded_by__username')
    list_filter = ('subject', 'created_at')
    readonly_fields = ('uploaded_by', 'created_at', 'updated_at')
    
    def save_model(self, request, obj, form, change):
        if not change:
            obj.uploaded_by = request.user
        super().save_model(request, obj, form, change)


# Register new authentication models
@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """Admin interface for user approval management"""
    list_display = ('user', 'approval_status', 'is_approved', 'approved_by', 'created_at')
    list_filter = ('approval_status', 'is_approved', 'created_at')
    search_fields = ('user__username', 'user__email', 'user__first_name', 'user__last_name')
    readonly_fields = ('created_at', 'updated_at', 'approved_at')
    
    fieldsets = (
        ('User Information', {
            'fields': ('user',)
        }),
        ('Approval Status', {
            'fields': ('approval_status', 'is_approved', 'approved_by', 'rejection_reason')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'approved_at'),
            'classes': ('collapse',)
        }),
    )
    
    def save_model(self, request, obj, form, change):
        """Automatically set approved_by when status changes to approved"""
        if change and form.has_changed():
            if 'approval_status' in form.changed_data:
                if obj.approval_status == 'approved':
                    obj.approved_by = request.user
                    obj.is_approved = True
                elif obj.approval_status == 'rejected':
                    obj.approved_by = request.user
                    obj.is_approved = False
        super().save_model(request, obj, form, change)


@admin.register(OTPVerification)
class OTPVerificationAdmin(admin.ModelAdmin):
    """Admin interface for OTP management"""
    list_display = ('user', 'email', 'is_verified', 'created_at', 'expires_at')
    list_filter = ('is_verified', 'created_at')
    search_fields = ('user__username', 'email')
    readonly_fields = ('user', 'otp', 'email', 'created_at', 'expires_at')
    
    fieldsets = (
        ('User Information', {
            'fields': ('user', 'email')
        }),
        ('OTP Details', {
            'fields': ('otp', 'is_verified')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'expires_at')
        }),
    )
    
    def has_add_permission(self, request):
        """Prevent manual OTP creation from admin"""
        return False

