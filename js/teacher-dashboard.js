// 教师仪表板JavaScript功能

document.addEventListener('DOMContentLoaded', function() {
    // 检查权限
    checkTeacherAuth();
    
    // 加载统计数据
    loadTeacherStats();
    
    // 更新时间
    updateTime();
    setInterval(updateTime, 1000);
});

// 检查教师权限
function checkTeacherAuth() {
    if (!Auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = Auth.getCurrentUser();
    if (user.role !== 'teacher') {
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

// 加载教师统计数据
function loadTeacherStats() {
    const user = Auth.getCurrentUser();
    const teacher = DataManager.teachers.getAll().find(t => t.name === user.name);
    
    if (!teacher) return;
    
    // 获取教师的课程
    const courses = DataManager.courses.getAll().filter(c => c.teacherId === teacher.id);
    
    // 获取教师教授的学生（通过课程）
    const students = DataManager.students.getAll();
    const teacherStudents = students.filter(s => 
        courses.some(c => c.classId === s.classId)
    );
    
    // 获取待录入的成绩
    const grades = DataManager.grades.getAll();
    const pendingGrades = courses.length * teacherStudents.length - grades.length;
    
    // 计算平均分
    const teacherGrades = grades.filter(g => 
        courses.some(c => c.id === g.courseId)
    );
    const avgScore = teacherGrades.length > 0 
        ? Math.round(teacherGrades.reduce((sum, g) => sum + g.score, 0) / teacherGrades.length)
        : 0;
    
    // 更新统计卡片
    updateStatCard('myCourses', courses.length);
    updateStatCard('myStudents', teacherStudents.length);
    updateStatCard('pendingGrades', Math.max(0, pendingGrades));
    updateStatCard('avgScore', avgScore);
}

// 更新统计卡片
function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        animateNumber(element, 0, value, 1000);
    }
}

// 数字动画
function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * easeOutQuart(progress));
        element.textContent = current;
        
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