from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AuthViewSet, UserProfileViewSet, PasswordResetViewSet,
    BiologyCambridgeViewSet, BiologyEdexcelViewSet, ChemistryCambridgeViewSet,
    ChemistryEdexcelViewSet, CombinedSciencesViewSet, BiologyasCambridgeViewSet,
    HomeworkSubmissionsViewSet, QuizSubmissionsViewSet, LiveSessionViewSet,
    AnnouncementViewSet, RecordingsViewSet, HomeworkViewSet, QuizViewSet
)

app_name = 'app2'

# Initialize DefaultRouter
router = DefaultRouter()
router.register(r'auth', AuthViewSet, basename='auth')
router.register(r'profiles', UserProfileViewSet, basename='profile')
# Backwards-compatible route used by frontend and docs
router.register(r'user-profiles', UserProfileViewSet, basename='user-profiles')
router.register(r'password-reset', PasswordResetViewSet, basename='password-reset')

# Course routes
router.register(r'biology-cambridge', BiologyCambridgeViewSet, basename='biology-cambridge')
router.register(r'biology-edexcel', BiologyEdexcelViewSet, basename='biology-edexcel')
router.register(r'chemistry-cambridge', ChemistryCambridgeViewSet, basename='chemistry-cambridge')
router.register(r'chemistry-edexcel', ChemistryEdexcelViewSet, basename='chemistry-edexcel')
router.register(r'combined-sciences', CombinedSciencesViewSet, basename='combined-sciences')
router.register(r'biology-as-cambridge', BiologyasCambridgeViewSet, basename='biology-as-cambridge')

# Submission routes
router.register(r'homework-submissions', HomeworkSubmissionsViewSet, basename='homework-submissions')
router.register(r'quiz-submissions', QuizSubmissionsViewSet, basename='quiz-submissions')

# Other routes
router.register(r'live-sessions', LiveSessionViewSet, basename='live-sessions')
router.register(r'announcements', AnnouncementViewSet, basename='announcements')
router.register(r'recordings', RecordingsViewSet, basename='recordings')
router.register(r'homeworks', HomeworkViewSet, basename='homeworks')
router.register(r'quizzes', QuizViewSet, basename='quizzes')

urlpatterns = [
    path('', include(router.urls)),
]
