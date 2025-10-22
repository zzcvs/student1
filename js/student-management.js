// 学生管理JavaScript功能

let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let filteredStudents = [];
let allStudents = [];
let allClasses = [];

document.addEventListener('DOMContentLoaded', function() {
    // 检查权限
    checkAuth();
    
    // 初始化页面
    initPage();
    
    // 绑定事件
    bindEvents();
    
    // 加载数据
    loadData();
});

// 初始化页面
function initPage() {
    // 加载班级选项
    loadClassOptions();
    
    // 设置搜索事件
    const searchInput = document.getElementById('searchInput');
    const classFilter = document.getElementById('classFilter');
    const genderFilter = document.getElementById('genderFilter');
    
    searchInput.addEventListener('input', debounce(filterStudents, 300));
    classFilter.addEventListener('change', filterStudents);
    genderFilter.addEventListener('change', filterStudents);
}

// 绑定事件
function bindEvents() {
    // 模态框外部点击关闭
    document.getElementById('studentModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hideModal();
        }
    });
    
    document.getElementById('viewModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hideViewModal();
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            hideModal();
            hideViewModal();
        }
    });
}

// 加载班级选项
function loadClassOptions() {
    allClasses = DataManager.classes.getAll();
    const classFilter = document.getElementById('classFilter');
    const studentClass = document.getElementById('studentClass');
    
    // 清空现有选项
    classFilter.innerHTML = '<option value="">所有班级</option>';
    studentClass.innerHTML = '<option value="">请选择班级</option>';
    
    // 添加班级选项
    allClasses.forEach(cls => {
        const option1 = new Option(cls.className, cls.id);
        const option2 = new Option(cls.className, cls.id);
        classFilter.appendChild(option1);
        studentClass.appendChild(option2);
    });
}

// 加载数据
function loadData() {
    allStudents = DataManager.students.getAll();
    filteredStudents = [...allStudents];
    renderTable();
    renderPagination();
}

// 筛选学生
function filterStudents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const classId = document.getElementById('classFilter').value;
    const gender = document.getElementById('genderFilter').value;
    
    filteredStudents = allStudents.filter(student => {
        const matchesSearch = !searchTerm || 
            student.name.toLowerCase().includes(searchTerm) ||
            student.studentId.toLowerCase().includes(searchTerm);
        
        const matchesClass = !classId || student.classId == classId;
        const matchesGender = !gender || student.gender === gender;
        
        return matchesSearch && matchesClass && matchesGender;
    });
    
    currentPage = 1;
    renderTable();
    renderPagination();
}

// 重置筛选
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('classFilter').value = '';
    document.getElementById('genderFilter').value = '';
    filterStudents();
}

// 渲染表格
function renderTable() {
    const tbody = document.getElementById('studentsTableBody');
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageStudents = filteredStudents.slice(startIndex, endIndex);
    
    if (pageStudents.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div>暂无学生数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = pageStudents.map(student => {
        const className = getClassName(student.classId);
        return `
            <tr>
                <td data-label="学号">${student.studentId}</td>
                <td data-label="姓名">${student.name}</td>
                <td data-label="性别">${student.gender}</td>
                <td data-label="年龄">${student.age}</td>
                <td data-label="班级">${className}</td>
                <td data-label="联系电话">${student.phone || '-'}</td>
                <td data-label="邮箱">${student.email || '-'}</td>
                <td data-label="操作">
                    <div class="action-buttons">
                        <button class="btn btn-info btn-sm" onclick="viewStudent(${student.id})">查看</button>
                        <button class="btn btn-warning btn-sm" onclick="editStudent(${student.id})">编辑</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})">删除</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// 渲染分页
function renderPagination() {
    totalPages = Math.ceil(filteredStudents.length / pageSize);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let paginationHTML = `
        <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>上一页</button>
    `;
    
    // 页码按钮
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    if (startPage > 1) {
        paginationHTML += `<button onclick="changePage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span>...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button onclick="changePage(${i})" ${i === currentPage ? 'class="active"' : ''}>${i}</button>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span>...</span>`;
        }
        paginationHTML += `<button onclick="changePage(${totalPages})">${totalPages}</button>`;
    }
    
    paginationHTML += `
        <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>下一页</button>
        <div class="pagination-info">
            第 ${currentPage} 页，共 ${totalPages} 页，总计 ${filteredStudents.length} 条记录
        </div>
    `;
    
    pagination.innerHTML = paginationHTML;
}

// 切换页面
function changePage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderTable();
    renderPagination();
}

// 获取班级名称
function getClassName(classId) {
    const cls = allClasses.find(c => c.id == classId);
    return cls ? cls.className : '未分配';
}

// 显示添加模态框
function showAddModal() {
    document.getElementById('modalTitle').textContent = '添加学生';
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('studentModal').classList.add('show');
}

// 查看学生
function viewStudent(id) {
    const student = allStudents.find(s => s.id === id);
    if (!student) return;
    
    const className = getClassName(student.classId);
    
    document.getElementById('studentDetails').innerHTML = `
        <div class="detail-item">
            <div class="detail-label">学号</div>
            <div class="detail-value">${student.studentId}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">姓名</div>
            <div class="detail-value">${student.name}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">性别</div>
            <div class="detail-value">${student.gender}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">年龄</div>
            <div class="detail-value">${student.age}岁</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">班级</div>
            <div class="detail-value">${className}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">联系电话</div>
            <div class="detail-value">${student.phone || '未填写'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">邮箱</div>
            <div class="detail-value">${student.email || '未填写'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">状态</div>
            <div class="detail-value">
                <span class="status-badge status-active">正常</span>
            </div>
        </div>
    `;
    
    document.getElementById('viewModal').classList.add('show');
}

// 编辑学生
function editStudent(id) {
    const student = allStudents.find(s => s.id === id);
    if (!student) return;
    
    document.getElementById('modalTitle').textContent = '编辑学生';
    document.getElementById('studentId').value = student.id;
    document.getElementById('studentIdInput').value = student.studentId;
    document.getElementById('studentName').value = student.name;
    document.getElementById('studentGender').value = student.gender;
    document.getElementById('studentAge').value = student.age;
    document.getElementById('studentClass').value = student.classId;
    document.getElementById('studentPhone').value = student.phone || '';
    document.getElementById('studentEmail').value = student.email || '';
    
    document.getElementById('studentModal').classList.add('show');
}

// 删除学生
function deleteStudent(id) {
    const student = allStudents.find(s => s.id === id);
    if (!student) return;
    
    if (Utils.confirm(`确定要删除学生 "${student.name}" 吗？此操作不可恢复。`)) {
        DataManager.students.delete(id);
        Utils.showMessage('学生删除成功', 'success');
        loadData();
    }
}

// 保存学生
function saveStudent() {
    const form = document.getElementById('studentForm');
    const formData = new FormData(form);
    
    // 表单验证
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const studentData = {
        studentId: formData.get('studentId').trim(),
        name: formData.get('name').trim(),
        gender: formData.get('gender'),
        age: parseInt(formData.get('age')),
        classId: parseInt(formData.get('classId')),
        phone: formData.get('phone').trim(),
        email: formData.get('email').trim()
    };
    
    // 验证学号唯一性
    const existingStudent = allStudents.find(s => 
        s.studentId === studentData.studentId && 
        s.id != formData.get('id')
    );
    
    if (existingStudent) {
        Utils.showMessage('学号已存在，请使用其他学号', 'error');
        return;
    }
    
    // 验证邮箱格式
    if (studentData.email && !Utils.validateEmail(studentData.email)) {
        Utils.showMessage('邮箱格式不正确', 'error');
        return;
    }
    
    // 验证手机号格式
    if (studentData.phone && !Utils.validatePhone(studentData.phone)) {
        Utils.showMessage('手机号格式不正确', 'error');
        return;
    }
    
    try {
        const id = formData.get('id');
        if (id) {
            // 更新学生
            DataManager.students.update(parseInt(id), studentData);
            Utils.showMessage('学生信息更新成功', 'success');
        } else {
            // 添加学生
            DataManager.students.add(studentData);
            Utils.showMessage('学生添加成功', 'success');
        }
        
        hideModal();
        loadData();
    } catch (error) {
        Utils.showMessage('操作失败，请重试', 'error');
    }
}

// 隐藏模态框
function hideModal() {
    document.getElementById('studentModal').classList.remove('show');
}

// 隐藏查看模态框
function hideViewModal() {
    document.getElementById('viewModal').classList.remove('show');
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}