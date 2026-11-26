
const form = document.getElementById('taskForm');
const nameInput = document.getElementById('taskName');
const categoryInput = document.getElementById('taskCategory');
const deadlineInput = document.getElementById('taskDeadline');
const editIdInput = document.getElementById('editId');

const list = document.getElementById('taskList');
const empty = document.getElementById('emptyState');
const filter = document.getElementById('filterStatus');
const cancelEdit = document.getElementById('cancelEdit');

// Mengambil data dari LocalStorage
let tasks = JSON.parse(
    localStorage.getItem('taskflow_tasks') || '[]'
);

// Menyimpan data
function save() {
    localStorage.setItem(
        'taskflow_tasks',
        JSON.stringify(tasks)
    );

    render();
}

// Mengubah format tanggal
function dateLabel(date) {
    if (!date) return 'Tanpa deadline';

    const d = new Date(date + 'T00:00:00');

    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Menampilkan daftar tugas
function render() {

    list.innerHTML = '';

    const filtered = tasks.filter(task => {

        if (filter.value === 'done') {
            return task.done;
        }

        if (filter.value === 'pending') {
            return !task.done;
        }

        return true;
    });

    empty.style.display =
        filtered.length ? 'none' : 'block';

    empty.textContent = tasks.length === 0
        ? 'Belum ada tugas. Tambahkan tugas pertamamu!'
        : 'Tidak ada tugas pada filter ini.';

    filtered.forEach(task => {

        const item = document.createElement('article');

        item.className = 'task' +
            (task.done ? ' completed' : '');

        // Checkbox selesai
        const check = document.createElement('input');

        check.type = 'checkbox';
        check.className = 'check';
        check.checked = task.done;

        check.setAttribute(
            'aria-label',
            'Tandai selesai'
        );

        check.addEventListener('change', () => {

            task.done = check.checked;

            save();

        });

        // Isi tugas
        const content = document.createElement('div');

        content.className = 'task-content';

        const title = document.createElement('div');

        title.className = 'task-title';
        title.textContent = task.name;

        const meta = document.createElement('div');

        meta.className = 'meta';

        const cat = document.createElement('span');

        cat.className = 'tag';
        cat.textContent = task.category;

        const due = document.createElement('span');

        due.textContent =
            '📅 ' + dateLabel(task.deadline);

        meta.append(cat, due);

        content.append(title, meta);

        // Tombol aksi
        const actions = document.createElement('div');

        actions.className = 'actions';

        // Tombol edit
        const edit = document.createElement('button');

        edit.className = 'edit';
        edit.textContent = 'Edit';

        edit.addEventListener('click', () => {

            startEdit(task.id);

        });

        // Tombol hapus
        const del = document.createElement('button');

        del.className = 'delete';
        del.textContent = 'Hapus';

        del.addEventListener('click', () => {

            removeTask(task.id);

        });

        actions.append(edit, del);

        item.append(check, content, actions);

        list.append(item);

    });

    // Menghitung jumlah tugas
    document.getElementById('totalCount').textContent =
        tasks.length;

    document.getElementById('pendingCount').textContent =
        tasks.filter(t => !t.done).length;

    document.getElementById('doneCount').textContent =
        tasks.filter(t => t.done).length;
}

// Menambahkan dan menyimpan tugas
form.addEventListener('submit', e => {

    e.preventDefault();

    const name = nameInput.value.trim();

    if (!name) return;

    const id = editIdInput.value;

    if (id) {

        const task = tasks.find(x => x.id === id);

        if (task) {

            task.name = name;
            task.category = categoryInput.value;
            task.deadline = deadlineInput.value;

        }

        resetForm();

    } else {

        tasks.unshift({

            id: crypto.randomUUID(),

            name: name,

            category: categoryInput.value,

            deadline: deadlineInput.value,

            done: false

        });

    }

    save();

    form.reset();

});

// Mengedit tugas
function startEdit(id) {

    const task = tasks.find(x => x.id === id);

    if (!task) return;

    nameInput.value = task.name;

    categoryInput.value = task.category;

    deadlineInput.value = task.deadline;

    editIdInput.value = id;

    document.getElementById('formTitle').textContent =
        'Edit Tugas';

    document.getElementById('submitBtn').textContent =
        'Simpan Perubahan';

    cancelEdit.classList.remove('hidden');

    nameInput.focus();

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

}

// Mengembalikan form seperti semula
function resetForm() {

    editIdInput.value = '';

    document.getElementById('formTitle').textContent =
        'Tambah Tugas Baru';

    document.getElementById('submitBtn').textContent =
        '＋ Tambahkan Tugas';

    cancelEdit.classList.add('hidden');

    form.reset();

}

// Menghapus tugas
function removeTask(id) {

    if (confirm('Yakin ingin menghapus tugas ini?')) {

        tasks = tasks.filter(task => task.id !== id);

        save();

        if (editIdInput.value === id) {
            resetForm();
        }

    }

}

// Tombol batal edit
cancelEdit.addEventListener('click', resetForm);

// Filter status
filter.addEventListener('change', render);

// Menampilkan data saat aplikasi dibuka
render();
