from django.db import migrations, models
from django.conf import settings
import django.db.models.deletion

def shift_steps(apps,schema_editor):
    Program=apps.get_model('programas','Program')
    from django.db.models import F
    Program.objects.using(schema_editor.connection.alias).filter(current_step__gte=2).update(current_step=F('current_step')+1)

class Migration(migrations.Migration):
    dependencies = [('programas','0002_corregir_optativa_procesal'), migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [migrations.RunPython(shift_steps,migrations.RunPython.noop),migrations.CreateModel(name='TeachingAccess', fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')),('shift',models.CharField(max_length=20,choices=[('Mañana','Mañana'),('Tarde','Tarde')])),('user',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,to=settings.AUTH_USER_MODEL)),('subject',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,to='programas.curriculumitem'))], options={'verbose_name':'acceso docente por cátedra','verbose_name_plural':'accesos docentes por cátedra'}),migrations.AddConstraint(model_name='teachingaccess',constraint=models.UniqueConstraint(fields=['user','subject','shift'],name='unique_teaching_access'))]
