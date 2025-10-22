// 仪表板JavaScript功能

document.addEventListener('DOMContentLoaded', function() {
    // 检查用户登录状态
    checkAuth();
    
    // 初始化仪表板
    initDashboard();
    
    // 更新时间
    updateTime();
    setInterval(updateTime, 1000);
    
    // 加载统计数据
    loadStatistics();
    
    // 初始化图表
    initCharts();
});

// 检查用户认证
function checkAuth() {
    if (!Auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = Auth.getCurrentUser();
    const currentPage = window.location.pathname;
    
    // 检查用户权限
    if (currentPage.includes('admin-dashboard') && user.role !== 'admin') {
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

// 初始化仪表板
function initDashboard() {
    // 移动端侧边栏切换
    setupMobileSidebar();
    
    // 设置活动菜单项
    setActiveMenuItem();
}

// 更新当前时间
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

// 加载统计数据
function loadStatistics() {
    // 获取数据
    const students = DataManager.students.getAll();
    const teachers = DataManager.teachers.getAll();
    const classes = DataManager.classes.getAll();
    const courses = DataManager.courses.getAll();
    
    // 更新统计卡片
    updateStatCard('totalStudents', students.length);
    updateStatCard('totalTeachers', teachers.length);
    updateStatCard('totalClasses', classes.length);
    updateStatCard('totalCourses', courses.length);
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

// 设置移动端侧边栏
function setupMobileSidebar() {
    // 创建菜单切换按钮
    const header = document.querySelector('.content-header');
    if (header && window.innerWidth <= 1024) {
        const menuButton = document.createElement('button');
        menuButton.innerHTML = '☰';
        menuButton.className = 'menu-toggle';
        menuButton.style.cssText = `
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0.5rem;
            color: #333;
        `;
        
        menuButton.addEventListener('click', function() {
            const sidebar = document.querySelector('.sidebar');
            sidebar.classList.toggle('active');
        });
        
        header.insertBefore(menuButton, header.firstChild);
    }
}

// 设置活动菜单项
function setActiveMenuItem() {
    const currentPage = window.location.pathname.split('/').pop();
    const menuLinks = document.querySelectorAll('.sidebar-menu a');
    
    menuLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
}

// 初始化图表
function initCharts() {
    const canvas = document.getElementById('studentChart');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        
        // 简单的饼图绘制
        drawPieChart(ctx, canvas.width, canvas.height);
    }
}

// 绘制饼图
function drawPieChart(ctx, width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 20;
    
    const data = [
        { label: '计算机科学', value: 30, color: '#667eea' },
        { label: '软件工程', value: 28, color: '#764ba2' },
        { label: '信息管理', value: 25, color: '#f093fb' },
        { label: '其他专业', value: 17, color: '#f5576c' }
    ];
    
    let currentAngle = 0;
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    data.forEach(item => {
        const sliceAngle = (item.value / total) * 2 * Math.PI;
        
        // 绘制扇形
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        
        // 绘制标签
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(item.value, labelX, labelY);
        
        currentAngle += sliceAngle;
    });
    
    // 绘制图例
    let legendY = 20;
    data.forEach(item => {
        ctx.fillStyle = item.color;
        ctx.fillRect(width - 120, legendY, 15, 15);
        
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(item.label, width - 100, legendY + 12);
        
        legendY += 25;
    });
}