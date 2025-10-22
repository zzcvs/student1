// 登录页面JavaScript功能

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    // 检查是否已经登录
    if (Auth.isLoggedIn()) {
        const user = Auth.getCurrentUser();
        redirectToDashboard(user.role);
        return;
    }
    
    // 处理登录表单提交
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(loginForm);
        const username = formData.get('username').trim();
        const password = formData.get('password').trim();
        const role = formData.get('role');
        
        // 表单验证
        if (!username || !password || !role) {
            Utils.showMessage('请填写完整的登录信息', 'error');
            return;
        }
        
        // 尝试登录
        const result = Auth.login(username, password);
        
        if (result.success) {
            // 验证用户角色
            if (result.user.role !== role) {
                Utils.showMessage('用户类型不匹配', 'error');
                return;
            }
            
            Utils.showMessage('登录成功，正在跳转...', 'success');
            
            // 延迟跳转，让用户看到成功消息
            setTimeout(() => {
                redirectToDashboard(result.user.role);
            }, 1000);
        } else {
            Utils.showMessage(result.message, 'error');
        }
    });
    
    // 演示账户快速登录
    setupDemoLogin();
});

// 根据用户角色跳转到相应的仪表板
function redirectToDashboard(role) {
    switch (role) {
        case 'admin':
            window.location.href = 'admin-dashboard.html';
            break;
        case 'teacher':
            window.location.href = 'teacher-dashboard.html';
            break;
        case 'student':
            window.location.href = 'student-dashboard.html';
            break;
        default:
            window.location.href = '../index.html';
    }
}

// 设置演示账户快速登录
function setupDemoLogin() {
    const demoAccounts = document.querySelectorAll('.demo-account');
    
    demoAccounts.forEach(account => {
        account.style.cursor = 'pointer';
        account.addEventListener('click', function() {
            const text = this.textContent;
            let username, password, role;
            
            if (text.includes('管理员')) {
                username = 'admin';
                password = 'admin123';
                role = 'admin';
            } else if (text.includes('教师')) {
                username = 'teacher1';
                password = 'teacher123';
                role = 'teacher';
            } else if (text.includes('学生')) {
                username = 'student1';
                password = 'student123';
                role = 'student';
            }
            
            if (username) {
                document.getElementById('username').value = username;
                document.getElementById('password').value = password;
                document.getElementById('role').value = role;
                
                // 添加点击效果
                this.style.background = '#c8e6c9';
                setTimeout(() => {
                    this.style.background = '';
                }, 200);
            }
        });
    });
}