 let display = document.getElementById('display');
    let expressionDisplay = document.getElementById('expression');
    let currentExpression = '';
    let isDarkTheme = true;
    let lastCalculation = '';
    
    function appendValue(value) {
      createRipple(event);
      animateButton(event.target);
      
      // Update expression display
      currentExpression += value;
      expressionDisplay.textContent = currentExpression;
      
      // Update main display with last part of expression
      let displayValue = display.value;
      
      // Handle operators specially
      if ('+-*/'.includes(value)) {
        display.value = value;
      } else {
        if (display.value === '0' || '+-*/'.includes(display.value)) {
          display.value = value;
        } else {
          display.value += value;
        }
      }
      
      // Limit expression length
      if (currentExpression.length > 30) {
        expressionDisplay.textContent = '...' + currentExpression.substring(currentExpression.length - 27);
      }
    }
    
    function clearDisplay() {
      createRipple(event);
      animateButton(event.target);
      display.value = '0';
      currentExpression = '';
      expressionDisplay.textContent = '';
    }
    
    function deleteLast() {
      createRipple(event);
      animateButton(event.target);
      
      if (currentExpression.length > 0) {
        currentExpression = currentExpression.slice(0, -1);
        expressionDisplay.textContent = currentExpression;
        
        // Update main display
        if (currentExpression.length === 0) {
          display.value = '0';
        } else {
          // Get the last number/operator from expression
          let lastPart = currentExpression.split(/[\+\-\*\/]/).pop();
          display.value = lastPart || '0';
        }
      }
    }
    
    function calculate() {
      createRipple(event);
      animateButton(event.target);
      
      if (currentExpression === '') return;
      
      try {
        // Replace × with * for evaluation
        let evalExpression = currentExpression.replace(/×/g, '*');
        
        // Use Function constructor for safe evaluation
        let result = Function('"use strict"; return (' + evalExpression + ')')();
        
        // Format result to avoid floating point issues
        if (Number.isFinite(result)) {
          // Limit decimal places
          result = parseFloat(result.toFixed(10));
          
          // Store last calculation
          lastCalculation = currentExpression + ' = ' + result;
          
          // Update displays
          display.value = result;
          expressionDisplay.textContent = lastCalculation;
          currentExpression = result.toString();
        } else {
          throw new Error('Invalid result');
        }
      } catch (error) {
        display.value = 'Error';
        expressionDisplay.textContent = 'Invalid expression';
        currentExpression = '';
        
        // Reset after 1.5 seconds
        setTimeout(() => {
          display.value = '0';
          expressionDisplay.textContent = '';
        }, 1500);
      }
    }
    
    // Animation functions
    function createRipple(event) {
      const button = event.currentTarget;
      const circle = document.createElement('span');
      const diameter = Math.max(button.clientWidth, button.clientHeight);
      const radius = diameter / 2;
      
      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
      circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
      circle.classList.add('ripple');
      
      const ripple = button.getElementsByClassName('ripple')[0];
      if (ripple) {
        ripple.remove();
      }
      
      button.appendChild(circle);
    }
    
    function animateButton(button) {
      button.classList.add('pressed');
      setTimeout(() => {
        button.classList.remove('pressed');
      }, 200);
    }
    
    // Theme toggle functionality
    document.getElementById('themeToggle').addEventListener('click', function() {
      createRipple(event);
      animateButton(this);
      
      isDarkTheme = !isDarkTheme;
      const body = document.body;
      const calculator = document.querySelector('.calculator');
      const icon = this.querySelector('i');
      
      if (isDarkTheme) {
        // Switch to dark theme
        body.style.background = 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)';
        calculator.style.background = 'rgba(25, 25, 35, 0.9)';
        icon.className = 'fas fa-moon';
        this.title = 'Switch to light theme';
      } else {
        // Switch to light theme
        body.style.background = 'linear-gradient(135deg, #8BC6EC 0%, #9599E2 100%)';
        calculator.style.background = 'rgba(255, 255, 255, 0.95)';
        calculator.style.color = '#333';
        calculator.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.2), 0 0 15px rgba(100, 100, 255, 0.1)';
        icon.className = 'fas fa-sun';
        this.title = 'Switch to dark theme';
      }
    });
    
    // Keyboard support
    document.addEventListener('keydown', function(event) {
      const key = event.key;
      
      // Number keys
      if (key >= '0' && key <= '9') {
        const button = document.querySelector(`button:not(.operator):not(.equal):not(.clear):not(.delete):contains("${key}")`);
        if (button) animateButton(button);
        appendValue(key);
      }
      
      // Operator keys
      else if (['+', '-', '*', '/', '.'].includes(key)) {
        const button = document.querySelector(`button[onclick*="${key}"]`);
        if (button) animateButton(button);
        appendValue(key === '*' ? '×' : key);
      }
      
      // Enter key for calculation
      else if (key === 'Enter' || key === '=') {
        const button = document.querySelector('.equal');
        if (button) animateButton(button);
        calculate();
      }
      
      // Escape key for clear
      else if (key === 'Escape') {
        const button = document.querySelector('.clear');
        if (button) animateButton(button);
        clearDisplay();
      }
      
      // Backspace for delete
      else if (key === 'Backspace') {
        const button = document.querySelector('.delete');
        if (button) animateButton(button);
        deleteLast();
      }
      
      // Prevent default for calculator keys
      if (['0','1','2','3','4','5','6','7','8','9','+','-','*','/','.','Enter','=','Escape','Backspace'].includes(key)) {
        event.preventDefault();
      }
    });
    
    // Initialize calculator
    display.value = '0';