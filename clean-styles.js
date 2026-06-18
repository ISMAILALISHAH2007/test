const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'Project ultron', 'control-panel.html');

if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Remove everything between <style> and </style>
    content = content.replace(/<style>[\s\S]*?<\/style>/, '');
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Removed inline styles from control-panel.html');
}
