const DB = {
    getUser: function(username) {
        const user = localStorage.getItem(`payboo_user_${username}`);
        return user ? JSON.parse(user) : null;
    },
    saveUser: function(userObj) {
        localStorage.setItem(`payboo_user_${userObj.username}`, JSON.stringify(userObj));
    },
    loginSession: function(username) {
        localStorage.setItem('payboo_active_session', username);
    },
    logoutSession: function() {
        localStorage.removeItem('payboo_active_session');
    },
    getActiveSession: function() {
        return localStorage.getItem('payboo_active_session');
    },
    getTheme: function() {
        return localStorage.getItem('payboo_theme') || 'dark';
    },
    setTheme: function(theme) {
        localStorage.setItem('payboo_theme', theme);
    }
};