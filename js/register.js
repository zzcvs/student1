// 注册页面JavaScript功能

document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    
    // 检查是否已经登录
    if (Auth.isLoggedIn()) {
        const user = Auth.getCurrentUser();
        window.location.href = `${user.role}-dashboard.html`;
        return;
    }
    
    // 处理注册表单提交
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(registerForm);
        const userData = {
            username: formData.get('username').trim(),
            password: formData.get('password').trim(),
            confirmPassword: formData.get('confirmPassword').trim(),
            name: formData.get('name').trim(),
            role: formData.get('role'),
            email: formData.get('email').trim(),
            phone: formData.get('phone').trim()
        };
        
        // 表单验证
        if (!validateForm(userData)) {
            return;
        }
        
        // 尝试注册
        const result = registerUser(userData);
        
        if (result.success) {
            Utils.showMessage('注册成功！请登录您的账户。', 'success');
            
            // 延迟跳转到登录页面
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            Utils.showMessage(result.message, 'error');
        }
    });
    
    // 实时密码确认验证
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    confirmPasswordInput.addEventListener('input', function() {
        if (this.value && this.value !== passwordInput.value) {
            this.setCustomValidity('密码不匹配');
        } else {
            this.setCustomValidity('');
        }
    });
    
    passwordInput.addEventListener('input', function() {
        if (confirmPasswordInput.value && confirmPasswordInput.value !== this.value) {
            confirmPasswordInput.setCustomValidity('密码不匹配');
        } else {
            confirmPasswordInput.setCustomValidity('');
        }
    });
});

// 表单验证
function validateForm(userData) {
    // 检查必填字段
    if (!userData.username || !userData.password || !userData.name || !userData.role) {
        Utils.showMessage('请填写所有必填字段', 'error');
        return false;
    }
    
    // 验证用户名长度
    if (userData.username.length < 3 || userData.username.length > 20) {
        Utils.showMessage('用户名长度应为3-20个字符', 'error');
        return false;
    }
    
    // 验证密码长度
    if (userData.password.length < 6) {
        Utils.showMessage('密码长度至少6个字符', 'error');
        return false;
    }
    
    // 验证密码确认
    if (userData.password !== userData.confirmPassword) {
        Utils.showMessage('两次输入的密码不一致', 'error');
        return false;
    }
    
    // 验证邮箱格式
    if (userData.email && !Utils.validateEmail(userData.email)) {
        Utils.showMessage('邮箱格式不正确', 'error');
        return false;
    }
    
    // 验证手机号格式
    if (userData.phone && !Utils.validatePhone(userData.phone)) {
        Utils.showMessage('手机号格式不正确', 'error');
        return false;
    }
    
    return true;
}

// 注册用户
function registerUser(userData) {
    // 检查用户名是否已存在
    const existingUser = DB.users.find(u => u.username === userData.username);
    if (existingUser) {
        return { success: false, message: '用户名已存在，请选择其他用户名' };
    }
    
    // 创建新用户
    const newUser = {
        id: DB.users.length > 0 ? Math.max(...DB.users.map(u => u.id)) + 1 : 1,
        username: userData.username,
        password: userData.password,
        role: userData.role,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        createdAt: new Date().toISOString(),
        status: 'active'
    };
    
    // 添加到数据库
    DB.users.push(newUser);
    
    // 根据用户类型创建对应的详细信息记录
    if (userData.role === 'student') {
        createStudentRecord(newUser);
    } else if (userData.role === 'teacher') {
        createTeacherRecord(newUser);
    }
    
    return { success: true, user: newUser };
}

// 创建学生记录
function createStudentRecord(user) {
    const studentRecord = {
        id: DataManager.students.getAll().length > 0 ? 
            Math.max(...DataManager.students.getAll().map(s => s.id)) + 1 : 1,
        studentId: generateStudentId(),
        name: user.name,
        gender: '', // 需要后续完善
        age: 0,     // 需要后续完善
        classId: null, // 需要后续分配
        phone: user.phone || '',
        email: user.email || '',
        userId: user.id
    };
    
    DataManager.students.add(studentRecord);
}

// 创建教师记录
function createTeacherRecord(user) {
    const teacherRecord = {
        id: DataManager.teachers.getAll().length > 0 ? 
            Math.max(...DataManager.teachers.getAll().map(t => t.id)) + 1 : 1,
        teacherId: generateTeacherId(),
        name: user.name,
        gender: '', // 需要后续完善
        age: 0,     // 需要后续完善
        subject: '', // 需要后续完善
        phone: user.phone || '',
        email: user.email || '',
        userId: user.id
    };
    
    DataManager.teachers.add(teacherRecord);
}

// 生成学号
function generateStudentId() {
    const year = new Date().getFullYear();
    const existingIds = DataManager.students.getAll()
        .map(s => s.studentId)
        .filter(id => id.startsWith(year.toString()));
    
    let maxNumber = 0;
    existingIds.forEach(id => {
        const number = parseInt(id.substring(4));
        if (number > maxNumber) {
            maxNumber = number;
        }
    });
    
    return `${year}${String(maxNumber + 1).padStart(3, '0')}`;
}

// 生成教师编号
function generateTeacherId() {
    const existingIds = DataManager.teachers.getAll().map(t => t.teacherId);
    let maxNumber = 0;
    
    existingIds.forEach(id => {
        if (id.startsWith('T')) {
            const number = parseInt(id.substring(1));
            if (number > maxNumber) {
                maxNumber = number;
            }
        }
    });
    
    return `T${String(maxNumber + 1).padStart(3, '0')}`;
}