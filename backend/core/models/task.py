from django.db import models
from django.core.validators import EmailValidator
from .project import Project


class TaskStatus(models.TextChoices):
    TODO = 'TODO', 'To Do'
    IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
    DONE = 'DONE', 'Done'


class Task(models.Model):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='tasks',
        db_index=True
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=TaskStatus.choices,
        default=TaskStatus.TODO
    )
    assignee_email = models.EmailField(
        validators=[EmailValidator()],
        blank=True,
        null=True
    )
    due_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'tasks'
        indexes = [
            models.Index(fields=['project', 'status']),
        ]

    def __str__(self):
        return f"{self.title} ({self.project.name})"


class TaskComment(models.Model):
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='comments',
        db_index=True
    )
    content = models.TextField()
    author_email = models.EmailField(validators=[EmailValidator()])
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'task_comments'
        indexes = [
            models.Index(fields=['task', 'timestamp']),
        ]
        ordering = ['-timestamp']

    def __str__(self):
        return f"Comment on {self.task.title} by {self.author_email}"
