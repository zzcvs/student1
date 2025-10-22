// 成绩管理JavaScript功能

let currentPage = 1;
let pageSize = 10;
let totalPages = 1;
let filteredGrades = [];
let allGrades = [];
let allStudents = [];
let allCourses = [];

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
    const courseFilter = document.getElementById('courseFilter');
    const semesterFilter = document.getElementById('semesterFilter');
    const gradeRangeFilter = document.getElementById('gradeRangeFilter');
    
    searchInput.addEventListener('input', debounce(filterGrades, 300));
    courseFilter.addEventListener('change', filterGrades);
    semesterFilter.addEventListener('change', filterGrades);
    gradeRangeFilter.addEventListener('change', filterGrades);
}

// 绑定事件
function bindEvents() {
    // 模态框外部点击关闭
    document.getElementById('gradeModal').addEventListener('click', function(e) {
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
    allStudents = DataManager.students.getAll();
    allCourses = DataManager.courses.getAll();
    
    // 课程筛选选项
    const courseFilter = document.getElementById('courseFilter');
    courseFilter.innerHTML = '<option value="">所有课程</option>';
    allCourses.forEach(course => {
        const option = new Option(course.courseName, course.id);
        courseFilter.appendChild(option);
    });
    
    // 成绩表单中的学生选项
    const gradeStudent = document.getElementById('gradeStudent');
    gradeStudent.innerHTML = '<option value="">请选择学生</option>';
    allStudents.forEach(student => {
        const option = new Option(`${student.name} (${student.studentId})`, student.id);
        gradeStudent.appendChild(option);
    });
    
    // 成绩表单中的课程选项
    const gradeCourse = document.getElementById('gradeCourse');
    gradeCourse.innerHTML = '<option value="">请选择课程</option>';
    allCourses.forEach(course => {
        const option = new Option(course.courseName, course.id);
        gradeCourse.appendChild(option);
    });
}

// 加载数据
function loadData() {
    allGrades = DataManager.grades.getAll();
    
    // 为每个成绩添加额外信息
    allGrades.forEach(grade => {
        grade.examType = grade.examType || '期末考试';
        grade.examDate = grade.examDate || new Date().toISOString().split('T')[0];
        grade.createTime = grade.createTime || new Date().toISOString();
    });
    
    filteredGrades = [...allGrades];
    renderTable();
    renderPagination();
    updateStats();
}

// 筛选成绩
function filterGrades() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const courseId = document.getElementById('courseFilter').value;
    const semester = document.getElementById('semesterFilter').value;
    const gradeRange = document.getElementById('gradeRangeFilter').value;
    
    filteredGrades = allGrades.filter(grade => {
        const student = getStudentById(grade.studentId);
        const matchesSearch = !searchTerm || 
            (student && (student.name.toLowerCase().includes(searchTerm) ||
            student.studentId.toLowerCase().includes(searchTerm)));
        
        const matchesCourse = !courseId || grade.courseId == courseId;
        const matchesSemester = !semester || grade.semester === semester;
        
        let matchesGradeRange = true;
        if (gradeRange) {
            const score = grade.score;
            switch (gradeRange) {
                case 'excellent':
                    matchesGradeRange = score >= 90;
                    break;
                case 'good':
                    matchesGradeRange = score >= 80 && score < 90;
                    break;
                case 'average':
                    matchesGradeRange = score >= 70 && score < 80;
                    break;
                case 'pass':
                    matchesGradeRange = score >= 60 && score < 70;
                    break;
                case 'fail':
                    matchesGradeRange = score < 60;
                    break;
            }
        }
        
        return matchesSearch && matchesCourse && matchesSemester && matchesGradeRange;
    });
    
    currentPage = 1;
    renderTable();
    renderPagination();
    updateStats();
}

// 重置筛选
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('courseFilter').value = '';
    document.getElementById('semesterFilter').value = '';
    document.getElementById('gradeRangeFilter').value = '';
    filterGrades();
}

// 渲染表格
function renderTable() {
    const tbody = document.getElementById('gradesTableBody');
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageGrades = filteredGrades.slice(startIndex, endIndex);
    
    if (pageGrades.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div>暂无成绩数据</div>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = pageGrades.map(grade => {
        const student = getStudentById(grade.studentId);
        const course = getCourseById(grade.courseId);
        const gradeLevel = getGradeLevel(grade.score);
        const createTime = new Date(grade.createTime).toLocaleDateString('zh-CN');
        
        return `
            <tr>
                <td data-label="学号">${student ? student.studentId : '未知'}</td>
                <td data-label="学生姓名">${student ? student.name : '未知学生'}</td>
                <td data-label="课程名称">${course ? course.courseName : '未知课程'}</td>
                <td data-label="成绩">
                    <span class="score ${getScoreClass(grade.score)}">${grade.score}</span>
                </td>
                <td data-label="等级">
                    <span class="grade-level ${getGradeLevelClass(grade.score)}">${gradeLevel}</span>
                </td>
                <td data-label="学期">${grade.semester}</td>
                <td data-label="录入时间">${createTime}</td>
                <td data-label="操作">
                    <div class="action-buttons">
                        <button class="btn btn-info btn-sm" onclick="viewGrade(${grade.id})">查看</button>
                        <button class="btn btn-warning btn-sm" onclick="editGrade(${grade.id})">编辑</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteGrade(${grade.id})">删除</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// 渲染分页
function renderPagination() {
    totalPages = Math.ceil(filteredGrades.length / pageSize);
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
            第 ${currentPage} 页，共 ${totalPages} 页，总计 ${filteredGrades.length} 条记录
        </div>
    `;
    
    pagination.innerHTML = paginationHTML;
}

// 更新统计信息
function updateStats() {
    const totalGrades = filteredGrades.length;
    const avgScore = totalGrades > 0 ? 
        (filteredGrades.reduce((sum, grade) => sum + grade.score, 0) / totalGrades).toFixed(1) : 0;
    const excellentCount = filteredGrades.filter(g => g.score >= 90).length;
    const passCount = filteredGrades.filter(g => g.score >= 60).length;
    
    const excellentRate = totalGrades > 0 ? ((excellentCount / totalGrades) * 100).toFixed(1) : 0;
    const passRate = totalGrades > 0 ? ((passCount / totalGrades) * 100).toFixed(1) : 0;
    
    document.getElementById('totalGrades').textContent = totalGrades;
    document.getElementById('avgScore').textContent = avgScore;
    document.getElementById('excellentRate').textContent = excellentRate + '%';
    document.getElementById('passRate').textContent = passRate + '%';
}

// 切换页面
function changePage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    renderTable();
    renderPagination();
}

// 获取学生信息
function getStudentById(studentId) {
    return allStudents.find(s => s.id == studentId);
}

// 获取课程信息
function getCourseById(courseId) {
    return allCourses.find(c => c.id == courseId);
}

// 获取成绩等级
function getGradeLevel(score) {
    if (score >= 90) return '优秀';
    if (score >= 80) return '良好';
    if (score >= 70) return '中等';
    if (score >= 60) return '及格';
    return '不及格';
}

// 获取分数样式类
function getScoreClass(score) {
    if (score >= 90) return 'score-excellent';
    if (score >= 80) return 'score-good';
    if (score >= 70) return 'score-average';
    if (score >= 60) return 'score-pass';
    return 'score-fail';
}

// 获取等级样式类
function getGradeLevelClass(score) {
    if (score >= 90) return 'level-excellent';
    if (score >= 80) return 'level-good';
    if (score >= 70) return 'level-average';
    if (score >= 60) return 'level-pass';
    return 'level-fail';
}

// 显示添加模态框
function showAddModal() {
    document.getElementById('modalTitle').textContent = '录入成绩';
    document.getElementById('gradeForm').reset();
    document.getElementById('gradeId').value = '';
    document.getElementById('gradeModal').classList.add('show');
}

// 查看成绩
function viewGrade(id) {
    const grade = allGrades.find(g => g.id === id);
    if (!grade) return;
    
    const student = getStudentById(grade.studentId);
    const course = getCourseById(grade.courseId);
    const gradeLevel = getGradeLevel(grade.score);
    const createTime = new Date(grade.createTime).toLocaleDateString('zh-CN');
    
    document.getElementById('gradeDetails').innerHTML = `
        <div class="detail-item">
            <div class="detail-label">学号</div>
            <div class="detail-value">${student ? student.studentId : '未知'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">学生姓名</div>
            <div class="detail-value">${student ? student.name : '未知学生'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">课程名称</div>
            <div class="detail-value">${course ? course.courseName : '未知课程'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">成绩</div>
            <div class="detail-value">
                <span class="score ${getScoreClass(grade.score)}">${grade.score}分</span>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-label">等级</div>
            <div class="detail-value">
                <span class="grade-level ${getGradeLevelClass(grade.score)}">${gradeLevel}</span>
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-label">学期</div>
            <div class="detail-value">${grade.semester}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">考试类型</div>
            <div class="detail-value">${grade.examType || '期末考试'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">考试日期</div>
            <div class="detail-value">${grade.examDate || '未设置'}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">录入时间</div>
            <div class="detail-value">${createTime}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label">备注</div>
            <div class="detail-value">${grade.remark || '无'}</div>
        </div>
    `;
    
    document.getElementById('viewModal').classList.add('show');
}

// 编辑成绩
function editGrade(id) {
    const grade = allGrades.find(g => g.id === id);
    if (!grade) return;
    
    document.getElementById('modalTitle').textContent = '编辑成绩';
    document.getElementById('gradeId').value = grade.id;
    document.getElementById('gradeStudent').value = grade.studentId;
    document.getElementById('gradeCourse').value = grade.courseId;
    document.getElementById('gradeScore').value = grade.score;
    document.getElementById('gradeSemester').value = grade.semester;
    document.getElementById('examType').value = grade.examType || '期末考试';
    document.getElementById('examDate').value = grade.examDate || '';
    document.getElementById('gradeRemark').value = grade.remark || '';
    
    document.getElementById('gradeModal').classList.add('show');
}

// 删除成绩
function deleteGrade(id) {
    const grade = allGrades.find(g => g.id === id);
    if (!grade) return;
    
    const student = getStudentById(grade.studentId);
    const course = getCourseById(grade.courseId);
    
    if (Utils.confirm(`确定要删除 "${student ? student.name : '未知学生'}" 的 "${course ? course.courseName : '未知课程'}" 成绩吗？此操作不可恢复。`)) {
        DataManager.grades.delete(id);
        Utils.showMessage('成绩删除成功', 'success');
        loadData();
    }
}

// 保存成绩
function saveGrade() {
    const form = document.getElementById('gradeForm');
    const formData = new FormData(form);
    
    // 表单验证
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const gradeData = {
        studentId: parseInt(formData.get('studentId')),
        courseId: parseInt(formData.get('courseId')),
        score: parseInt(formData.get('score')),
        semester: formData.get('semester'),
        examType: formData.get('examType') || '期末考试',
        examDate: formData.get('examDate') || null,
        remark: formData.get('remark').trim(),
        createTime: new Date().toISOString()
    };
    
    // 验证成绩范围
    if (gradeData.score < 0 || gradeData.score > 100) {
        Utils.showMessage('成绩必须在0-100之间', 'error');
        return;
    }
    
    // 验证重复录入
    const existingGrade = allGrades.find(g => 
        g.studentId === gradeData.studentId && 
        g.courseId === gradeData.courseId &&
        g.semester === gradeData.semester &&
        g.id != formData.get('id')
    );
    
    if (existingGrade) {
        Utils.showMessage('该学生在此学期的该课程成绩已存在', 'error');
        return;
    }
    
    try {
        const id = formData.get('id');
        if (id) {
            // 更新成绩
            const existingGrade = allGrades.find(g => g.id == id);
            gradeData.createTime = existingGrade.createTime; // 保持原录入时间
            DataManager.grades.update(parseInt(id), gradeData);
            Utils.showMessage('成绩更新成功', 'success');
        } else {
            // 添加成绩
            DataManager.grades.add(gradeData);
            Utils.showMessage('成绩录入成功', 'success');
        }
        
        hideModal();
        loadData();
    } catch (error) {
        Utils.showMessage('操作失败，请重试', 'error');
    }
}

// 导出成绩
function exportGrades() {
    if (filteredGrades.length === 0) {
        Utils.showMessage('没有可导出的成绩数据', 'error');
        return;
    }
    
    // 准备导出数据
    const exportData = filteredGrades.map(grade => {
        const student = getStudentById(grade.studentId);
        const course = getCourseById(grade.courseId);
        return {
            '学号': student ? student.studentId : '未知',
            '学生姓名': student ? student.name : '未知学生',
            '课程名称': course ? course.courseName : '未知课程',
            '成绩': grade.score,
            '等级': getGradeLevel(grade.score),
            '学期': grade.semester,
            '考试类型': grade.examType || '期末考试',
            '考试日期': grade.examDate || '',
            '备注': grade.remark || ''
        };
    });
    
    // 转换为CSV格式
    const headers = Object.keys(exportData[0]);
    const csvContent = [
        headers.join(','),
        ...exportData.map(row => headers.map(header => `"${row[header]}"`).join(','))
    ].join('\n');
    
    // 下载文件
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `成绩单_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    Utils.showMessage('成绩导出成功', 'success');
}

// 隐藏模态框
function hideModal() {
    document.getElementById('gradeModal').classList.remove('show');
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