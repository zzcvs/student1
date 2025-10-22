// 教师管理JavaScript功能

let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let filteredTeachers = [];
let allTeachers = [];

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
    // 设置搜索事件
    const searchInput = document.getElementById('searchInput');
    const subjectFilter = document.getElementById('subjectFilter');
    const genderFilter = document.getElementById('genderFilter');
    
    searchInput.addEventListener('input', debounce(filterTeachers, 300));
    subjectFilter.addEventListener('change', filterTeachers);
    genderFilter.addEventListener('change', filterTeachers);
}

// 绑定事件
function bindEvents() {
    // 模态框外部点击关闭
    document.getElementById('teacherModal').addEventListener('click', function(e) {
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

// 加载数据
function loadData() {
    allTeachers = DataManager.teachers.getAll();
    filteredTeachers = [...allTeachers];
    renderTable();
    renderPagination();
}

// 筛选教师
function filterTeachers() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const subject = document.getElementById('subjectFilter').value;
    const gender = document.getElementById('genderFilter').value;
    
    filteredTeachers = allTeachers.filter(teacher => {
        const matchesSearch = !searchTerm || 
            teacher.name.toLowerCase().includes(searchTerm) ||
            teacher.teacherId.toLowerCase().includes(searchTerm);
        
        const matchesSubject = !subject || teacher.subject === subject;
        const matchesGender = !gender || teacher.gender === gender;
        
        return matchesSearch && matchesSubject && matchesGender;
    });
    
    currentPage = 1;
    renderTable();
    renderPagination();
}

// 重置筛选
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('subjectFilter').value = '';
    document.getElementById('genderFilter').value = '';
    filterTeachers();
}

// 渲染表格
function renderTable() {
    const tbody = document.getElementById('teachersTableBody');
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageTeachers = filteredTeachers.slice(startIndex, endIndex);
    
    if (pageTeachers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div>暂无教师数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = pageTeachers.map(teacher => {
        return `
            <tr>
                <td data-label="工号">${teacher.teacherId}</td>
                <td data-label="姓名">${teacher.name}</td>
                <td data-label="性别">${teacher.gender}</td>
                <td data-label="年龄">${teacher.age}</td>
                <td data-label="学科">${teacher.subject}</td>
                <td data-label="联系电话">${teacher.phone || '-'}</td>
                <td data-label="邮箱">${teacher.email || '-'}</td>
                <td data-label="操作">
                    <div class="action-buttons">
                        <button class="btn btn-info btn-sm" onclick="viewTeacher(${teacher.id})">查看</button>
                        <button class="btn btn-warning btn-sm" onclick="editTeacher(${teacher.id})">编辑</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteTeacher(${teacher.id})">删除</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// 渲染分页
function renderPagination() {
    totalPages = Math.ceil(filteredTeachers.length / pageSize);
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
            第 ${currentPage} 页，共 ${totalPages} 页，总计 ${filteredTeachers.length} 条记录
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

// 显示添加模态框
function showAddModal() {
    document.getElementById('modalTitle').textContent = '添加教师';
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherId').value = '';
    document.getElementById('teacherModal').classList.add('show');
}

// 查看教师
function viewTeacher(id) {
    const teacher = allTeachers.find(t => t.id === id);
    if (!teacher) return;
    
    document.getElementById('teacherDetails').innerHTML = `
        <div class="detail-item">
            <div class="detail-label">工号</div>
            <div class="detail-value">${teacher.teacherId}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">姓名</div>
            <div class="detail-value">${teacher.name}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">性别</div>
            <div class="detail-value">${teacher.gender}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">年龄</div>
            <div class="detail-value">${teacher.age}岁</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">学科</div>
            <div class="detail-value">${teacher.subject}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">联系电话</div>
            <div class="detail-value">${teacher.phone || '未填写'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">邮箱</div>
            <div class="detail-value">${teacher.email || '未填写'}</div>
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

// 编辑教师
function editTeacher(id) {
    const teacher = allTeachers.find(t => t.id === id);
    if (!teacher) return;
    
    document.getElementById('modalTitle').textContent = '编辑教师';
    document.getElementById('teacherId').value = teacher.id;
    document.getElementById('teacherIdInput').value = teacher.teacherId;
    document.getElementById('teacherName').value = teacher.name;
    document.getElementById('teacherGender').value = teacher.gender;
    document.getElementById('teacherAge').value = teacher.age;
    document.getElementById('teacherSubject').value = teacher.subject;
    document.getElementById('teacherPhone').value = teacher.phone || '';
    document.getElementById('teacherEmail').value = teacher.email || '';
    
    document.getElementById('teacherModal').classList.add('show');
}

// 删除教师
function deleteTeacher(id) {
    const teacher = allTeachers.find(t => t.id === id);
    if (!teacher) return;
    
    if (Utils.confirm(`确定要删除教师 "${teacher.name}" 吗？此操作不可恢复。`)) {
        DataManager.teachers.delete(id);
        Utils.showMessage('教师删除成功', 'success');
        loadData();
    }
}

// 保存教师
function saveTeacher() {
    const form = document.getElementById('teacherForm');
    const formData = new FormData(form);
    
    // 表单验证
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const teacherData = {
        teacherId: formData.get('teacherId').trim(),
        name: formData.get('name').trim(),
        gender: formData.get('gender'),
        age: parseInt(formData.get('age')),
        subject: formData.get('subject'),
        phone: formData.get('phone').trim(),
        email: formData.get('email').trim()
    };
    
    // 验证工号唯一性
    const existingTeacher = allTeachers.find(t => 
        t.teacherId === teacherData.teacherId && 
        t.id != formData.get('id')
    );
    
    if (existingTeacher) {
        Utils.showMessage('工号已存在，请使用其他工号', 'error');
        return;
    }
    
    // 验证邮箱格式
    if (teacherData.email && !Utils.validateEmail(teacherData.email)) {
        Utils.showMessage('邮箱格式不正确', 'error');
        return;
    }
    
    // 验证手机号格式
    if (teacherData.phone && !Utils.validatePhone(teacherData.phone)) {
        Utils.showMessage('手机号格式不正确', 'error');
        return;
    }
    
    try {
        const id = formData.get('id');
        if (id) {
            // 更新教师
            DataManager.teachers.update(parseInt(id), teacherData);
            Utils.showMessage('教师信息更新成功', 'success');
        } else {
            // 添加教师
            DataManager.teachers.add(teacherData);
            Utils.showMessage('教师添加成功', 'success');
        }
        
        hideModal();
        loadData();
    } catch (error) {
        Utils.showMessage('操作失败，请重试', 'error');
    }
}

// 隐藏模态框
function hideModal() {
    document.getElementById('teacherModal').classList.remove('show');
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