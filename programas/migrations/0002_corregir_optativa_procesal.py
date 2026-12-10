from django.db import migrations


def corregir(apps, schema_editor):
    Item = apps.get_model('programas', 'CurriculumItem')
    Program = apps.get_model('programas', 'Program')
    db = schema_editor.connection.alias
    items = Item.objects.using(db)
    programs = Program.objects.using(db)
    target = items.filter(name='Derecho Procesal Constitucional').first()
    previous = items.filter(name='Constitucional').first()
    if target is None and previous is not None:
        target = previous
        target.name = 'Derecho Procesal Constitucional'
        target.save(using=db, update_fields=['name'])
    old = items.filter(name='Derecho Procesal').first()
    if target is None and old is not None:
        target = old
        target.name = 'Derecho Procesal Constitucional'
        target.save(using=db, update_fields=['name'])
    if target is None:
        return
    for program in programs.filter(subject_id__in=[i.pk for i in (target, previous, old) if i is not None]):
        payload = dict(program.payload or {})
        payload['subject_name'] = target.name
        payload['subject_id'] = str(target.pk)
        program.subject_id = target.pk
        program.payload = payload
        program.save(using=db, update_fields=['subject','payload'])
    items.filter(name__in=['Derecho Procesal','Constitucional']).exclude(pk=target.pk).delete()


class Migration(migrations.Migration):
    dependencies = [('programas','0001_initial')]
    operations = [migrations.RunPython(corregir)]
