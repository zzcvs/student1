// 班级管理JavaScript功能

let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let filteredClasses = [];
let allClasses = [];
let allTeachers = [];
let allStudents = [];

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
    // 加载教师选项
    loadTeacherOptions();
    
    // 设置搜索事件
    const searchInput = document.getElementById('searchInput');
    const gradeFilter = document.getElementById('gradeFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    searchInput.addEventListener('input', debounce(filterClasses, 300));
    gradeFilter.addEventListener('change', filterClasses);
    statusFilter.addEventListener('change', filterClasses);
}

// 绑定事件
function bindEvents() {
    // 模态框外部点击关闭
    document.getElementById('classModal').addEventListener('click', function(e) {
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

// 加载教师选项
function loadTeacherOptions() {
    allTeachers = DataManager.teachers.getAll();
    const classTeacher = document.getElementById('classTeacher');
    
    // 清空现有选项
    classTeacher.innerHTML = '<option value="">请选择班主任</option>';
    
    // 添加教师选项
    allTeachers.forEach(teacher => {
        const option = new Option(`${teacher.name} (${teacher.teacherId})`, teacher.id);
        classTeacher.appendChild(option);
    });
}

// 加载数据
function loadData() {
    allClasses = DataManager.classes.getAll();
    allStudents = DataManager.students.getAll();
    
    // 为每个班级计算学生人数
    allClasses.forEach(cls => {
        cls.studentCount = allStudents.filter(s => s.classId === cls.id).length;
        cls.status = cls.status || 'active';
        cls.createTime = cls.createTime || new Date().toISOString();
    });
    
    filteredClasses = [...allClasses];
    renderTable();
    renderPagination();
}

// 筛选班级
function filterClasses() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const grade = document.getElementById('gradeFilter').value;
    const status = document.getElementById('statusFilter').value;
    
    filteredClasses = allClasses.filter(cls => {
        const matchesSearch = !searchTerm || 
            cls.className.toLowerCase().includes(searchTerm);
        
        const matchesGrade = !grade || cls.grade === grade;
        const matchesStatus = !status || cls.status === status;
        
        return matchesSearch && matchesGrade && matchesStatus;
    });
    
    currentPage = 1;
    renderTable();
    renderPagination();
}

// 重置筛选
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('gradeFilter').value = '';
    document.getElementById('statusFilter').value = '';
    filterClasses();
}

// 渲染表格
function renderTable() {
    const tbody = document.getElementById('classesTableBody');
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageClasses = filteredClasses.slice(startIndex, endIndex);
    
    if (pageClasses.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <div>暂无班级数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = pageClasses.map(cls => {
        const teacherName = getTeacherName(cls.teacherId);
        const statusText = cls.status === 'active' ? '正常' : '停用';
        const statusClass = cls.status === 'active' ? 'status-active' : 'status-inactive';
        const createTime = new Date(cls.createTime).toLocaleDateString('zh-CN');
        
        return `
            <tr>
                <td data-label="班级名称">${cls.className}</td>
                <td data-label="年级">${cls.grade}级</td>
                <td data-label="学生人数">${cls.studentCount}人</td>
                <td data-label="班主任">${teacherName}</td>
                <td data-label="创建时间">${createTime}</td>
                <td data-label="状态">
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td data-label="操作">
                    <div class="action-buttons">
                        <button class="btn btn-info btn-sm" onclick="viewClass(${cls.id})">查看</button>
                        <button class="btn btn-warning btn-sm" onclick="editClass(${cls.id})">编辑</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteClass(${cls.id})">删除</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// 渲染分页
function renderPagination() {
    totalPages = Math.ceil(filteredClasses.length / pageSize);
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
            第 ${currentPage} 页，共 ${totalPages} 页，总计 ${filteredClasses.length} 条记录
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

// 获取教师名称
function getTeacherName(teacherId) {
    if (!teacherId) return '未分配';
    const teacher = allTeachers.find(t => t.id == teacherId);
    return teacher ? teacher.name : '未知教师';
}

// 显示添加模态框
function showAddModal() {
    document.getElementById('modalTitle').textContent = '创建班级';
    document.getElementById('classForm').reset();
    document.getElementById('classId').value = '';
    document.getElementById('classModal').classList.add('show');
}

// 查看班级
function viewClass(id) {
    const cls = allClasses.find(c => c.id === id);
    if (!cls) return;
    
    const teacherName = getTeacherName(cls.teacherId);
    const statusText = cls.status === 'active' ? '正常' : '停用';
    const statusClass = cls.status === 'active' ? 'status-active' : 'status-inactive';
    const createTime = new Date(cls.createTime).toLocaleDateString('zh-CN');
    
    document.getElementById('classDetails').innerHTML = `
        <div class="detail-item">
            <div class="detail-label">班级名称</div>
            <div class="detail-value">${cls.className}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">年级</div>
            <div class="detail-value">${cls.grade}级</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">学生人数</div>
            <div class="detail-value">${cls.studentCount}人</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">最大人数</div>
            <div class="detail-value">${cls.maxStudents || 30}人</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">班主任</div>
            <div class="detail-value">${teacherName}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">创建时间</div>
            <div class="detail-value">${createTime}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">状态</div>
            <div class="detail-value">
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-label">班级描述</div>
            <div class="detail-value">${cls.description || '暂无描述'}</div>
        </div>
    `;
    
    // 显示班级学生列表
    const classStudents = allStudents.filter(s => s.classId === cls.id);
    const studentsListHTML = classStudents.length > 0 ? 
        classStudents.map(student => `
            <div class="student-item">
                <span class="student-id">${student.studentId}</span>
                <span class="student-name">${student.name}</span>
                <span class="student-gender">${student.gender}</span>
            </div>
        `).join('') :
        '<div class="empty-state">暂无学生</div>';
    
    document.getElementById('studentsList').innerHTML = studentsListHTML;
    
    document.getElementById('viewModal').classList.add('show');
}

// 编辑班级
function editClass(id) {
    const cls = allClasses.find(c => c.id === id);
    if (!cls) return;
    
    document.getElementById('modalTitle').textContent = '编辑班级';
    document.getElementById('classId').value = cls.id;
    document.getElementById('className').value = cls.className;
    document.getElementById('classGrade').value = cls.grade;
    document.getElementById('maxStudents').value = cls.maxStudents || 30;
    document.getElementById('classTeacher').value = cls.teacherId || '';
    document.getElementById('classDescription').value = cls.description || '';
    
    document.getElementById('classModal').classList.add('show');
}

// 删除班级
function deleteClass(id) {
    const cls = allClasses.find(c => c.id === id);
    if (!cls) return;
    
    // 检查是否有学生
    const hasStudents = allStudents.some(s => s.classId === cls.id);
    if (hasStudents) {
        Utils.showMessage('该班级还有学生，无法删除', 'error');
        return;
    }
    
    if (Utils.confirm(`确定要删除班级 "${cls.className}" 吗？此操作不可恢复。`)) {
        DataManager.classes.delete(id);
        Utils.showMessage('班级删除成功', 'success');
        loadData();
    }
}

// 保存班级
function saveClass() {
    const form = document.getElementById('classForm');
    const formData = new FormData(form);
    
    // 表单验证
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const classData = {
        className: formData.get('className').trim(),
        grade: formData.get('grade'),
        maxStudents: parseInt(formData.get('maxStudents')) || 30,
        teacherId: formData.get('teacherId') ? parseInt(formData.get('teacherId')) : null,
        description: formData.get('description').trim(),
        status: 'active',
        createTime: new Date().toISOString()
    };
    
    // 验证班级名称唯一性
    const existingClass = allClasses.find(c => 
        c.className === classData.className && 
        c.id != formData.get('id')
    );
    
    if (existingClass) {
        Utils.showMessage('班级名称已存在，请使用其他名称', 'error');
        return;
    }
    
    try {
        const id = formData.get('id');
        if (id) {
            // 更新班级
            const existingClass = allClasses.find(c => c.id == id);
            classData.createTime = existingClass.createTime; // 保持原创建时间
            DataManager.classes.update(parseInt(id), classData);
            Utils.showMessage('班级信息更新成功', 'success');
        } else {
            // 添加班级
            DataManager.classes.add(classData);
            Utils.showMessage('班级创建成功', 'success');
        }
        
        hideModal();
        loadData();
    } catch (error) {
        Utils.showMessage('操作失败，请重试', 'error');
    }
}

// 管理学生
function manageStudents() {
    hideViewModal();
    // 跳转到学生管理页面
    window.location.href = 'student-management.html';
}

// 隐藏模态框
function hideModal() {
    document.getElementById('classModal').classList.remove('show');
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