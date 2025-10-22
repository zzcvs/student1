// 学生仪表板JavaScript功能

document.addEventListener('DOMContentLoaded', function() {
    // 检查权限
    checkStudentAuth();
    
    // 加载学生信息
    loadStudentInfo();
    
    // 更新时间
    updateTime();
    setInterval(updateTime, 1000);
});

// 检查学生权限
function checkStudentAuth() {
    if (!Auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = Auth.getCurrentUser();
    if (user.role !== 'student') {
        Utils.showMessage('您没有权限访问此页面', 'error');
        setTimeout(() => {
            Auth.logout();
        }, 2000);
        return;
    }
    
    // 更新用户信息显示
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = user.name || user.username;
    }
}

// 加载学生信息
function loadStudentInfo() {
    const user = Auth.getCurrentUser();
    const student = DataManager.students.getAll().find(s => s.name === user.name);
    
    if (!student) return;
    
    // 获取班级信息
    const studentClass = DataManager.classes.getAll().find(c => c.id === student.classId);
    
    // 获取学生成绩
    const grades = DataManager.grades.getAll().filter(g => g.studentId === student.id);
    
    // 获取课程信息
    const courses = DataManager.courses.getAll();
    
    // 计算统计数据
    const totalCredits = grades.reduce((sum, grade) => {
        const course = courses.find(c => c.id === grade.courseId);
        return sum + (course ? course.credits : 0);
    }, 0);
    
    const gpa = grades.length > 0 
        ? (grades.reduce((sum, g) => sum + (g.score / 25), 0) / grades.length).toFixed(1)
        : '0.0';
    
    // 更新学生信息显示
    updateStudentInfo(student, studentClass, grades.length, totalCredits, gpa);
}

// 更新学生信息显示
function updateStudentInfo(student, studentClass, completedCourses, totalCredits, gpa) {
    // 基本信息
    const elements = {
        studentName: student.name,
        studentId: student.studentId,
        studentClass: studentClass ? studentClass.className : '未分配',
        studentMajor: '计算机科学与技术', // 示例专业
        studentGrade: studentClass ? studentClass.grade + '级' : '-'
    };
    
    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });
    
    // 学术统计
    animateNumber(document.getElementById('gpa'), 0, parseFloat(gpa), 1000, 1);
    animateNumber(document.getElementById('totalCredits'), 0, totalCredits, 1000);
    animateNumber(document.getElementById('completedCourses'), 0, completedCourses, 1000);
}

// 数字动画（支持小数）
function animateNumber(element, start, end, duration, decimals = 0) {
    if (!element) return;
    
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = start + (end - start) * easeOutQuart(progress);
        element.textContent = decimals > 0 ? current.toFixed(decimals) : Math.floor(current);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// 缓动函数
function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
}

// 更新时间
function updateTime() {
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        const now = new Date();
        const timeString = now.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        timeElement.textContent = timeString;
    }
}