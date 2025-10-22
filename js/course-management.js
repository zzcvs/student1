// 课程管理JavaScript功能

let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let filteredCourses = [];
let allCourses = [];
let allTeachers = [];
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
    // 加载选项
    loadOptions();
    
    // 设置搜索事件
    const searchInput = document.getElementById('searchInput');
    const teacherFilter = document.getElementById('teacherFilter');
    const creditsFilter = document.getElementById('creditsFilter');
    
    searchInput.addEventListener('input', debounce(filterCourses, 300));
    teacherFilter.addEventListener('change', filterCourses);
    creditsFilter.addEventListener('change', filterCourses);
}

// 绑定事件
function bindEvents() {
    // 模态框外部点击关闭
    document.getElementById('courseModal').addEventListener('click', function(e) {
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

// 加载选项
function loadOptions() {
    allTeachers = DataManager.teachers.getAll();
    allClasses = DataManager.classes.getAll();
    
    // 教师筛选选项
    const teacherFilter = document.getElementById('teacherFilter');
    teacherFilter.innerHTML = '<option value="">所有教师</option>';
    allTeachers.forEach(teacher => {
        const option = new Option(teacher.name, teacher.id);
        teacherFilter.appendChild(option);
    });
    
    // 课程表单中的教师选项
    const courseTeacher = document.getElementById('courseTeacher');
    courseTeacher.innerHTML = '<option value="">请选择教师</option>';
    allTeachers.forEach(teacher => {
        const option = new Option(`${teacher.name} (${teacher.subject})`, teacher.id);
        courseTeacher.appendChild(option);
    });
    
    // 课程表单中的班级选项
    const courseClass = document.getElementById('courseClass');
    courseClass.innerHTML = '<option value="">请选择班级</option>';
    allClasses.forEach(cls => {
        const option = new Option(cls.className, cls.id);
        courseClass.appendChild(option);
    });
}

// 加载数据
function loadData() {
    allCourses = DataManager.courses.getAll();
    
    // 为每个课程添加状态和类型信息
    allCourses.forEach(course => {
        course.status = course.status || 'active';
        course.courseType = course.courseType || '必修';
        course.hours = course.hours || 32;
        course.semester = course.semester || '2024-2';
    });
    
    filteredCourses = [...allCourses];
    renderTable();
    renderPagination();
}

// 筛选课程
function filterCourses() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const teacherId = document.getElementById('teacherFilter').value;
    const credits = document.getElementById('creditsFilter').value;
    
    filteredCourses = allCourses.filter(course => {
        const matchesSearch = !searchTerm || 
            course.courseName.toLowerCase().includes(searchTerm) ||
            course.courseId.toLowerCase().includes(searchTerm);
        
        const matchesTeacher = !teacherId || course.teacherId == teacherId;
        const matchesCredits = !credits || course.credits == credits;
        
        return matchesSearch && matchesTeacher && matchesCredits;
    });
    
    currentPage = 1;
    renderTable();
    renderPagination();
}

// 重置筛选
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('teacherFilter').value = '';
    document.getElementById('creditsFilter').value = '';
    filterCourses();
}

// 渲染表格
function renderTable() {
    const tbody = document.getElementById('coursesTableBody');
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageCourses = filteredCourses.slice(startIndex, endIndex);
    
    if (pageCourses.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div>暂无课程数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = pageCourses.map(course => {
        const teacherName = getTeacherName(course.teacherId);
        const className = getClassName(course.classId);
        const statusText = course.status === 'active' ? '正常' : '停用';
        const statusClass = course.status === 'active' ? 'status-active' : 'status-inactive';
        
        return `
            <tr>
                <td data-label="课程号">${course.courseId}</td>
                <td data-label="课程名称">${course.courseName}</td>
                <td data-label="学分">${course.credits}学分</td>
                <td data-label="授课教师">${teacherName}</td>
                <td data-label="授课班级">${className}</td>
                <td data-label="课程类型">${course.courseType}</td>
                <td data-label="状态">
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td data-label="操作">
                    <div class="action-buttons">
                        <button class="btn btn-info btn-sm" onclick="viewCourse(${course.id})">查看</button>
                        <button class="btn btn-warning btn-sm" onclick="editCourse(${course.id})">编辑</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteCourse(${course.id})">删除</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// 渲染分页
function renderPagination() {
    totalPages = Math.ceil(filteredCourses.length / pageSize);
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
            第 ${currentPage} 页，共 ${totalPages} 页，总计 ${filteredCourses.length} 条记录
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

// 获取班级名称
function getClassName(classId) {
    if (!classId) return '未分配';
    const cls = allClasses.find(c => c.id == classId);
    return cls ? cls.className : '未知班级';
}

// 显示添加模态框
function showAddModal() {
    document.getElementById('modalTitle').textContent = '添加课程';
    document.getElementById('courseForm').reset();
    document.getElementById('courseId').value = '';
    document.getElementById('courseModal').classList.add('show');
}

// 查看课程
function viewCourse(id) {
    const course = allCourses.find(c => c.id === id);
    if (!course) return;
    
    const teacherName = getTeacherName(course.teacherId);
    const className = getClassName(course.classId);
    const statusText = course.status === 'active' ? '正常' : '停用';
    const statusClass = course.status === 'active' ? 'status-active' : 'status-inactive';
    
    document.getElementById('courseDetails').innerHTML = `
        <div class="detail-item">
            <div class="detail-label">课程号</div>
            <div class="detail-value">${course.courseId}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">课程名称</div>
            <div class="detail-value">${course.courseName}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">学分</div>
            <div class="detail-value">${course.credits}学分</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">课程类型</div>
            <div class="detail-value">${course.courseType}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">授课教师</div>
            <div class="detail-value">${teacherName}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">授课班级</div>
            <div class="detail-value">${className}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">课时数</div>
            <div class="detail-value">${course.hours || 32}课时</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">学期</div>
            <div class="detail-value">${course.semester || '2024-2'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">状态</div>
            <div class="detail-value">
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-label">课程描述</div>
            <div class="detail-value">${course.description || '暂无描述'}</div>
        </div>
    `;
    
    document.getElementById('viewModal').classList.add('show');
}

// 编辑课程
function editCourse(id) {
    const course = allCourses.find(c => c.id === id);
    if (!course) return;
    
    document.getElementById('modalTitle').textContent = '编辑课程';
    document.getElementById('courseId').value = course.id;
    document.getElementById('courseIdInput').value = course.courseId;
    document.getElementById('courseName').value = course.courseName;
    document.getElementById('courseCredits').value = course.credits;
    document.getElementById('courseType').value = course.courseType || '必修';
    document.getElementById('courseTeacher').value = course.teacherId || '';
    document.getElementById('courseClass').value = course.classId || '';
    document.getElementById('courseHours').value = course.hours || 32;
    document.getElementById('courseSemester').value = course.semester || '2024-2';
    document.getElementById('courseDescription').value = course.description || '';
    
    document.getElementById('courseModal').classList.add('show');
}

// 删除课程
function deleteCourse(id) {
    const course = allCourses.find(c => c.id === id);
    if (!course) return;
    
    // 检查是否有成绩记录
    const grades = DataManager.grades.getAll();
    const hasGrades = grades.some(g => g.courseId === course.id);
    if (hasGrades) {
        Utils.showMessage('该课程已有成绩记录，无法删除', 'error');
        return;
    }
    
    if (Utils.confirm(`确定要删除课程 "${course.courseName}" 吗？此操作不可恢复。`)) {
        DataManager.courses.delete(id);
        Utils.showMessage('课程删除成功', 'success');
        loadData();
    }
}

// 保存课程
function saveCourse() {
    const form = document.getElementById('courseForm');
    const formData = new FormData(form);
    
    // 表单验证
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const courseData = {
        courseId: formData.get('courseId').trim(),
        courseName: formData.get('courseName').trim(),
        credits: parseInt(formData.get('credits')),
        courseType: formData.get('courseType'),
        teacherId: formData.get('teacherId') ? parseInt(formData.get('teacherId')) : null,
        classId: formData.get('classId') ? parseInt(formData.get('classId')) : null,
        hours: parseInt(formData.get('hours')) || 32,
        semester: formData.get('semester') || '2024-2',
        description: formData.get('description').trim(),
        status: 'active'
    };
    
    // 验证课程号唯一性
    const existingCourse = allCourses.find(c => 
        c.courseId === courseData.courseId && 
        c.id != formData.get('id')
    );
    
    if (existingCourse) {
        Utils.showMessage('课程号已存在，请使用其他课程号', 'error');
        return;
    }
    
    try {
        const id = formData.get('id');
        if (id) {
            // 更新课程
            DataManager.courses.update(parseInt(id), courseData);
            Utils.showMessage('课程信息更新成功', 'success');
        } else {
            // 添加课程
            DataManager.courses.add(courseData);
            Utils.showMessage('课程添加成功', 'success');
        }
        
        hideModal();
        loadData();
    } catch (error) {
        Utils.showMessage('操作失败，请重试', 'error');
    }
}

// 课程安排
function manageCourseSchedule() {
    hideViewModal();
    // 这里可以跳转到课程安排页面或显示课程安排模态框
    Utils.showMessage('课程安排功能开发中...', 'info');
}

// 隐藏模态框
function hideModal() {
    document.getElementById('courseModal').classList.remove('show');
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