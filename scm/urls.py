from rest_framework.routers import DefaultRouter
from .views import StudentViewSet, CourseViewSet, EnrollmentViewSet, MarkViewSet

router = DefaultRouter()
router.register("students", StudentViewSet, basename="students")
router.register("courses", CourseViewSet, basename="courses")
router.register("enrollments", EnrollmentViewSet, basename="enrollments")
router.register("marks", MarkViewSet, basename="marks")

urlpatterns = router.urls