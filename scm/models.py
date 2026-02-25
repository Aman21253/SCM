from django.db import models
from django.utils import timezone

class Student(models.Model):
    roll_no = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    semester = models.IntegerField()
    batch = models.CharField(max_length=20, null=True, blank=True)

    status = models.CharField(
        max_length=10,
        choices=[("active", "active"), ("inactive", "inactive")],
        default="active"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "students"

    def __str__(self):
        return f"{self.roll_no} - {self.name}"


class Course(models.Model):
    course_code = models.CharField(max_length=30, unique=True)
    title = models.CharField(max_length=150)
    credits = models.IntegerField()
    semester = models.IntegerField()
    instructor = models.CharField(max_length=120, null=True, blank=True)

    status = models.CharField(
        max_length=10,
        choices=[("active", "active"), ("inactive", "inactive")],
        default="active"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "courses"

    def __str__(self):
        return f"{self.course_code} - {self.title}"


class Enrollment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, db_column="student_id")
    course = models.ForeignKey(Course, on_delete=models.CASCADE, db_column="course_id")
    enrolled_on = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = "enrollments"
        unique_together = ("student", "course")

    def __str__(self):
        return f"{self.student} -> {self.course}"


class Mark(models.Model):
    enrollment = models.OneToOneField(
        Enrollment,
        on_delete=models.CASCADE,
        db_column="enrollment_id",
        related_name="mark"
    )
    marks = models.DecimalField(max_digits=5, decimal_places=2)
    updated_on = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "marks"

    def __str__(self):
        return str(self.marks)