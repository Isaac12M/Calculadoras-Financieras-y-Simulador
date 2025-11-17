// Agregar partículas al fondo
function createParticles() {
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    document.body.appendChild(particlesContainer);

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 20 + 5;
        const left = Math.random() * 100;
        const animationDuration = Math.random() * 20 + 10;
        const animationDelay = Math.random() * 5;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${left}%`;
        particle.style.animationDuration = `${animationDuration}s`;
        particle.style.animationDelay = `${animationDelay}s`;
        
        particlesContainer.appendChild(particle);
    }
}

// Sistema de Validación Mejorado
function setupValidation() {
    // Configurar validación para todos los campos numéricos
    const numberInputs = document.querySelectorAll('input[type="number"]');
    
    numberInputs.forEach(input => {
        // Validar al perder el foco
        input.addEventListener('blur', validateNumberInput);
        
        // Validar mientras se escribe
        input.addEventListener('input', validateNumberInputRealTime);
        
        // Prevenir entrada de caracteres no numéricos
        input.addEventListener('keydown', preventInvalidCharacters);
        
        // Prevenir pegado de texto no numérico
        input.addEventListener('paste', handlePaste);
    });
}

function validateNumberInput(event) {
    const input = event.target;
    const value = input.value.trim();
    const validationMessage = input.parentElement.querySelector('.validation-message');
    const parent = input.parentElement;
    
    // Remover clases anteriores
    parent.classList.remove('valid', 'invalid');
    
    // Si está vacío, no mostrar error (solo si es requerido)
    if (value === '') {
        input.classList.remove('validation-error');
        validationMessage.classList.remove('active');
        return true;
    }
    
    // Validar que sea un número válido y positivo
    const numberValue = parseFloat(value);
    
    if (isNaN(numberValue)) {
        showValidationError(input, validationMessage, parent, 'Solo se permiten números');
        return false;
    }
    
    if (numberValue < 0) {
        showValidationError(input, validationMessage, parent, 'Solo se permiten números positivos');
        return false;
    }
    
    if (numberValue === 0 && input.id.includes('rate')) {
        // Permitir tasa 0%?
        showValidationSuccess(input, validationMessage, parent);
        return true;
    }
    
    if (numberValue <= 0) {
        showValidationError(input, validationMessage, parent, 'El valor debe ser mayor a 0');
        return false;
    }
    
    // Si pasa todas las validaciones
    showValidationSuccess(input, validationMessage, parent);
    return true;
}

function validateNumberInputRealTime(event) {
    const input = event.target;
    const value = input.value;
    
    // Remover caracteres no numéricos excepto punto decimal y negativo
    const sanitizedValue = value.replace(/[^0-9.]/g, '');
    
    // Si hay múltiples puntos decimales, mantener solo el primero
    const parts = sanitizedValue.split('.');
    if (parts.length > 2) {
        input.value = parts[0] + '.' + parts.slice(1).join('');
    } else if (sanitizedValue !== value) {
        input.value = sanitizedValue;
    }
}

function preventInvalidCharacters(event) {
    const key = event.key;
    const input = event.target;
    const value = input.value;
    
    // Permitir teclas de control
    if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) {
        return;
    }
    
    // Permitir punto decimal solo si no existe ya uno
    if (key === '.' && value.includes('.')) {
        event.preventDefault();
        return;
    }
    
    // Permitir solo números y punto decimal
    if (!/[\d.]/.test(key)) {
        event.preventDefault();
        
        // Mostrar mensaje temporal
        const validationMessage = input.parentElement.querySelector('.validation-message');
        const parent = input.parentElement;
        
        showValidationError(input, validationMessage, parent, 'Solo se permiten números y punto decimal');
        
        // Ocultar mensaje después de 2 segundos
        setTimeout(() => {
            validationMessage.classList.remove('active');
        }, 2000);
    }
}

function handlePaste(event) {
    const paste = (event.clipboardData || window.clipboardData).getData('text');
    const numberRegex = /^-?\d*\.?\d+$/;
    
    if (!numberRegex.test(paste)) {
        event.preventDefault();
        
        const input = event.target;
        const validationMessage = input.parentElement.querySelector('.validation-message');
        const parent = input.parentElement;
        
        showValidationError(input, validationMessage, parent, 'No se puede pegar texto, solo números');
        
        setTimeout(() => {
            validationMessage.classList.remove('active');
        }, 3000);
    }
}

function showValidationError(input, validationMessage, parent, message) {
    input.classList.add('validation-error');
    validationMessage.textContent = message;
    validationMessage.classList.add('active');
    parent.classList.add('invalid');
    parent.classList.remove('valid');
}

function showValidationSuccess(input, validationMessage, parent) {
    input.classList.remove('validation-error');
    validationMessage.classList.remove('active');
    parent.classList.add('valid');
    parent.classList.remove('invalid');
}

// Función para validar todos los campos antes del cálculo
function validateAllFields(calculatorType) {
    let isValid = true;
    let fieldSelectors = [];
    
    // Definir campos por calculadora
    switch(calculatorType) {
        case 'simple':
            fieldSelectors = ['#simple-capital', '#simple-rate', '#simple-time', '#simple-interest', '#simple-amount'];
            break;
        case 'compound':
            fieldSelectors = ['#compound-capital', '#compound-rate', '#compound-time', '#compound-compounding', '#compound-amount', '#compound-interest'];
            break;
        case 'credit':
            fieldSelectors = ['#credit-amount', '#credit-rate', '#credit-time'];
            break;
    }
    
    // Validar cada campo
    fieldSelectors.forEach(selector => {
        const input = document.querySelector(selector);
        if (input && input.value.trim() !== '') {
            // Crear evento blur simulado para validar
            const event = new Event('blur');
            input.dispatchEvent(event);
            
            // Verificar si el campo tiene error
            if (input.classList.contains('validation-error')) {
                isValid = false;
            }
        }
    });
    
    return isValid;
}

// Funciones para convertir unidades de tiempo
function convertTimeToYears(time, unit) {
    if (unit === 'months') {
        return time / 12;
    }
    return time;
}

function convertYearsToTime(years, unit) {
    if (unit === 'months') {
        return years * 12;
    }
    return years;
}

// Funciones para reiniciar calculadoras
function resetSimpleCalculator() {
    const inputs = [
        'simple-capital', 'simple-rate', 'simple-time', 
        'simple-interest', 'simple-amount'
    ];
    
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = '';
    });
    
    document.getElementById('simple-time-unit').value = 'years';
    document.getElementById('simple-unknown').value = 'capital';
    
    document.getElementById('simple-result').classList.remove('active');
    document.getElementById('simple-formula').value = '';
    
    // Limpiar validación
    document.querySelectorAll('#simple-calculator .input-with-validation').forEach(group => {
        group.classList.remove('valid', 'invalid');
        const input = group.querySelector('input');
        if (input) input.classList.remove('validation-error');
        const message = group.querySelector('.validation-message');
        if (message) message.classList.remove('active');
    });
    
    updateSimpleFormula();
    showNotification('🔄 Calculadora de interés simple reiniciada');
}

function resetCompoundCalculator() {
    const inputs = [
        'compound-capital', 'compound-rate', 'compound-time', 
        'compound-compounding', 'compound-amount', 'compound-interest'
    ];
    
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = '';
    });
    
    document.getElementById('compound-time-unit').value = 'years';
    document.getElementById('compound-compounding').value = '1';
    document.getElementById('compound-unknown').value = 'capital';
    
    document.getElementById('compound-result').classList.remove('active');
    document.getElementById('compound-formula').value = '';
    
    // Limpiar validación
    document.querySelectorAll('#compound-calculator .input-with-validation').forEach(group => {
        group.classList.remove('valid', 'invalid');
        const input = group.querySelector('input');
        if (input) input.classList.remove('validation-error');
        const message = group.querySelector('.validation-message');
        if (message) message.classList.remove('active');
    });
    
    updateCompoundFormula();
    showNotification('🔄 Calculadora de interés compuesto reiniciada');
}

function resetCreditCalculator() {
    const inputs = [
        'credit-amount', 'credit-rate', 'credit-time'
    ];
    
    inputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) input.value = '';
    });
    
    document.getElementById('credit-time-unit').value = 'years';
    document.getElementById('credit-type').value = 'french';
    
    document.getElementById('credit-result').classList.remove('active');
    document.getElementById('credit-table-body').innerHTML = '';
    
    // Limpiar validación
    document.querySelectorAll('#credit-calculator .input-with-validation').forEach(group => {
        group.classList.remove('valid', 'invalid');
        const input = group.querySelector('input');
        if (input) input.classList.remove('validation-error');
        const message = group.querySelector('.validation-message');
        if (message) message.classList.remove('active');
    });
    
    showNotification('🔄 Simulador de crédito reiniciado');
}

// Funciones para cambiar entre calculadoras
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM cargado - inicializando calculadoras');
    
    // Crear partículas de fondo
    createParticles();
    
    // Configurar sistema de validación
    setupValidation();
    
    // Inicializar navegación entre calculadoras
    document.querySelectorAll('.calc-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            console.log('Botón clickeado:', this.dataset.calc);
            
            // Remover clase active de todos los botones y calculadoras
            document.querySelectorAll('.calc-btn').forEach(b => {
                b.classList.remove('active');
            });
            document.querySelectorAll('.calculator').forEach(c => {
                c.classList.remove('active');
            });
            
            // Agregar clase active al botón y calculadora seleccionada
            this.classList.add('active');
            const calculatorId = this.dataset.calc + '-calculator';
            document.getElementById(calculatorId).classList.add('active');
            
            console.log('Calculadora activa:', calculatorId);
        });
    });

    // Inicializar fórmulas
    updateSimpleFormula();
    updateCompoundFormula();

    // Configurar event listeners para las fórmulas
    document.getElementById('simple-unknown').addEventListener('change', updateSimpleFormula);
    document.getElementById('compound-unknown').addEventListener('change', updateCompoundFormula);

    // Configurar botones de cálculo y reinicio
    document.getElementById('simple-calculate').addEventListener('click', calculateSimpleInterest);
    document.getElementById('simple-reset').addEventListener('click', resetSimpleCalculator);
    
    document.getElementById('compound-calculate').addEventListener('click', calculateCompoundInterest);
    document.getElementById('compound-reset').addEventListener('click', resetCompoundCalculator);
    
    document.getElementById('credit-calculate').addEventListener('click', calculateCredit);
    document.getElementById('credit-reset').addEventListener('click', resetCreditCalculator);
    
    // Efectos de entrada en los campos
    document.querySelectorAll('input, select').forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
});

// Función para actualizar fórmula automáticamente (Interés Simple)
function updateSimpleFormula() {
    const unknown = document.getElementById('simple-unknown').value;
    let formula = "";
    
    switch(unknown) {
        case 'capital':
            formula = "C = I / (i × n)";
            break;
        case 'rate':
            formula = "i = I / (C * n) ";
            break;
        case 'time':
            formula = "n = I / (C * i)";
            break;
        case 'interest':
            formula = "I = C * i * n";
            break;
        case 'amount':
            formula = "M = C + I";
            break;
    }
    
    document.getElementById('simple-formula').value = formula;
}

// Función para actualizar fórmula automáticamente (Interés Compuesto)
function updateCompoundFormula() {
    const unknown = document.getElementById('compound-unknown').value;
    let formula = "";
    
    switch(unknown) {
        case 'capital':
            formula = "C = M / (1 + i/m)^(n*m)";
            break;
        case 'rate':
            formula = "i = m * ((M/C)^(1/(n*m)) - 1) * 100";
            break;
        case 'time':
            formula = "n = log(M/C) / (m * log(1 + i/m))";
            break;
        case 'compounding':
            formula = "m = log(M/C) / (n * log(1 + i/m))";
            break;
        case 'amount':
            formula = "M = C * (1 + i/m)^(n*m)";
            break;
        case 'interest':
            formula = "I = M - C";
            break;
    }
    
    document.getElementById('compound-formula').value = formula;
}

// Función para mostrar notificación
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background: ${type === 'success' ? 'linear-gradient(135deg, #27ae60, #2ecc71)' : 'linear-gradient(135deg, #e74c3c, #c0392b)'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        font-weight: 600;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Calculadora de Interés Simple
function calculateSimpleInterest() {
    console.log('Calculando interés simple...');
    
    // Validar campos antes de calcular
    if (!validateAllFields('simple')) {
        showNotification('Corrige los errores en los campos antes de calcular', 'error');
        return;
    }
    
    const btn = document.getElementById('simple-calculate');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="loading"></span> Calculando...';
    btn.disabled = true;
    
    setTimeout(() => {
        // Obtener valores
        const capital = parseFloat(document.getElementById('simple-capital').value) || null;
        const rate = parseFloat(document.getElementById('simple-rate').value) || null;
        const time = parseFloat(document.getElementById('simple-time').value) || null;
        const timeUnit = document.getElementById('simple-time-unit').value;
        const interest = parseFloat(document.getElementById('simple-interest').value) || null;
        const amount = parseFloat(document.getElementById('simple-amount').value) || null;
        const unknown = document.getElementById('simple-unknown').value;
        
        console.log('Valores:', {capital, rate, time, timeUnit, interest, amount, unknown});
        
        // Validar que hay exactamente 3 valores conocidos
        const knownValues = [capital, rate, time, interest, amount].filter(val => val !== null).length;
        if (knownValues !== 3) {
            showNotification('Debe ingresar exactamente tres valores conocidos', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
            return;
        }
        
        // Convertir tiempo a años para cálculo interno
        let timeInYears = time;
        if (time !== null && timeUnit === 'months') {
            timeInYears = time / 12;
        }
        
        // Calcular según la incógnita seleccionada
        let resultCapital = capital;
        let resultRate = rate;
        let resultTime = timeInYears;
        let resultInterest = interest;
        let resultAmount = amount;
        
        switch(unknown) {
            case 'capital':
                if (amount !== null && interest !== null) {
                    resultCapital = amount - interest;
                } else if (interest !== null && rate !== null && time !== null) {
                    resultCapital = interest / (rate/100 * timeInYears);
                }
                break;
            case 'rate':
                if (interest !== null && capital !== null && time !== null) {
                    resultRate = (interest / (capital * timeInYears)) * 100;
                }
                break;
            case 'time':
                if (interest !== null && capital !== null && rate !== null) {
                    resultTime = interest / (capital * rate/100);
                    // Convertir a la unidad seleccionada
                    if (timeUnit === 'months') {
                        resultTime = resultTime * 12;
                    }
                }
                break;
            case 'interest':
                if (capital !== null && rate !== null && time !== null) {
                    resultInterest = capital * (rate/100) * timeInYears;
                } else if (amount !== null && capital !== null) {
                    resultInterest = amount - capital;
                }
                break;
            case 'amount':
                if (capital !== null && interest !== null) {
                    resultAmount = capital + interest;
                } else if (capital !== null && rate !== null && time !== null) {
                    resultInterest = capital * (rate/100) * timeInYears;
                    resultAmount = capital + resultInterest;
                }
                break;
        }
        
        // Calcular valores que puedan faltar
        if (resultAmount === null && resultCapital !== null && resultInterest !== null) {
            resultAmount = resultCapital + resultInterest;
        }
        
        if (resultInterest === null && resultCapital !== null && resultAmount !== null) {
            resultInterest = resultAmount - resultCapital;
        }
        
        if (resultCapital === null && resultAmount !== null && resultInterest !== null) {
            resultCapital = resultAmount - resultInterest;
        }
        
        // Mostrar resultados
        document.getElementById('simple-result-capital').textContent = resultCapital !== null ? 
            `$${resultCapital.toFixed(2)}` : '-';
        document.getElementById('simple-result-rate').textContent = resultRate !== null ? 
            `${resultRate.toFixed(2)}%` : '-';
        
        // Mostrar tiempo en la unidad correcta
        if (unknown === 'time') {
            document.getElementById('simple-result-time').textContent = resultTime !== null ? 
                `${resultTime.toFixed(2)} ${timeUnit === 'months' ? 'meses' : 'años'}` : '-';
        } else {
            const displayTime = timeUnit === 'months' ? (timeInYears * 12) : timeInYears;
            document.getElementById('simple-result-time').textContent = time !== null ? 
                `${displayTime.toFixed(2)} ${timeUnit === 'months' ? 'meses' : 'años'}` : '-';
        }
        
        document.getElementById('simple-result-interest').textContent = resultInterest !== null ? 
            `$${resultInterest.toFixed(2)}` : '-';
        document.getElementById('simple-result-amount').textContent = resultAmount !== null ? 
            `$${resultAmount.toFixed(2)}` : '-';
        
        document.getElementById('simple-result').classList.add('active');
        showNotification('Cálculo completado correctamente');
        console.log('Cálculo completado');
        
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 1000);
}

// Calculadora de Interés Compuesto
function calculateCompoundInterest() {
    console.log('Calculando interés compuesto...');
    
    // Validar campos antes de calcular
    if (!validateAllFields('compound')) {
        showNotification('❌ Corrige los errores en los campos antes de calcular', 'error');
        return;
    }
    
    const btn = document.getElementById('compound-calculate');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="loading"></span> Calculando...';
    btn.disabled = true;
    
    setTimeout(() => {
        // Obtener valores
        const capital = parseFloat(document.getElementById('compound-capital').value) || null;
        const rate = parseFloat(document.getElementById('compound-rate').value) || null;
        const time = parseFloat(document.getElementById('compound-time').value) || null;
        const timeUnit = document.getElementById('compound-time-unit').value;
        const compounding = parseInt(document.getElementById('compound-compounding').value) || 1;
        const amount = parseFloat(document.getElementById('compound-amount').value) || null;
        const interest = parseFloat(document.getElementById('compound-interest').value) || null;
        const unknown = document.getElementById('compound-unknown').value;
        
        console.log('Valores:', {capital, rate, time, timeUnit, compounding, amount, interest, unknown});
        
        // Validar que hay exactamente 4 valores conocidos
        const knownValues = [capital, rate, time, compounding, amount, interest].filter(val => val !== null).length;
        if (knownValues !== 4) {
            showNotification('❌ Debe ingresar exactamente cuatro valores conocidos', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
            return;
        }
        
        // Convertir tiempo a años para cálculo interno
        let timeInYears = time;
        if (time !== null && timeUnit === 'months') {
            timeInYears = time / 12;
        }
        
        // Calcular según la incógnita seleccionada
        let resultCapital = capital;
        let resultRate = rate;
        let resultTime = timeInYears;
        let resultCompounding = compounding;
        let resultAmount = amount;
        let resultInterest = interest;
        
        // Si no tenemos el monto pero tenemos capital e interés, calcularlo
        if (resultAmount === null && resultCapital !== null && resultInterest !== null) {
            resultAmount = resultCapital + resultInterest;
        }
        
        // Si no tenemos el interés pero tenemos capital y monto, calcularlo
        if (resultInterest === null && resultCapital !== null && resultAmount !== null) {
            resultInterest = resultAmount - resultCapital;
        }
        
        switch(unknown) {
            case 'capital':
                if (resultAmount !== null) {
                    resultCapital = resultAmount / Math.pow(1 + (resultRate/100)/resultCompounding, resultTime * resultCompounding);
                } else if (resultInterest !== null) {
                    resultCapital = resultInterest / (Math.pow(1 + (resultRate/100)/resultCompounding, resultTime * resultCompounding) - 1);
                }
                break;
            case 'rate':
                let low = 0;
                let high = 100;
                let mid;
                for (let i = 0; i < 100; i++) {
                    mid = (low + high) / 2;
                    const calculatedAmount = resultCapital * Math.pow(1 + mid/100/resultCompounding, resultTime * resultCompounding);
                    
                    if (Math.abs(calculatedAmount - resultAmount) < 0.01) break;
                    
                    if (calculatedAmount < resultAmount) {
                        low = mid;
                    } else {
                        high = mid;
                    }
                }
                resultRate = mid;
                break;
            case 'time':
                resultTime = Math.log(resultAmount / resultCapital) / (resultCompounding * Math.log(1 + (resultRate/100)/resultCompounding));
                // Convertir a la unidad seleccionada
                if (timeUnit === 'months') {
                    resultTime = resultTime * 12;
                }
                break;
            case 'compounding':
                let mLow = 1;
                let mHigh = 365;
                let mMid;
                for (let i = 0; i < 100; i++) {
                    mMid = Math.round((mLow + mHigh) / 2);
                    const calculatedAmount = resultCapital * Math.pow(1 + (resultRate/100)/mMid, resultTime * mMid);
                    
                    if (Math.abs(calculatedAmount - resultAmount) < 0.01) break;
                    
                    if (calculatedAmount < resultAmount) {
                        mLow = mMid;
                    } else {
                        mHigh = mMid;
                    }
                }
                resultCompounding = mMid;
                break;
            case 'amount':
                resultAmount = resultCapital * Math.pow(1 + (resultRate/100)/resultCompounding, resultTime * resultCompounding);
                break;
            case 'interest':
                resultInterest = resultAmount - resultCapital;
                break;
        }
        
        // Asegurarse de que todos los valores estén calculados
        if (resultAmount === null && resultCapital !== null && resultInterest !== null) {
            resultAmount = resultCapital + resultInterest;
        }
        
        if (resultInterest === null && resultCapital !== null && resultAmount !== null) {
            resultInterest = resultAmount - resultCapital;
        }
        
        // Mostrar resultados
        document.getElementById('compound-result-capital').textContent = resultCapital !== null ? 
            `$${resultCapital.toFixed(2)}` : '-';
        document.getElementById('compound-result-rate').textContent = resultRate !== null ? 
            `${resultRate.toFixed(2)}%` : '-';
        
        // Mostrar tiempo en la unidad correcta
        if (unknown === 'time') {
            document.getElementById('compound-result-time').textContent = resultTime !== null ? 
                `${resultTime.toFixed(2)} ${timeUnit === 'months' ? 'meses' : 'años'}` : '-';
        } else {
            const displayTime = timeUnit === 'months' ? (timeInYears * 12) : timeInYears;
            document.getElementById('compound-result-time').textContent = time !== null ? 
                `${displayTime.toFixed(2)} ${timeUnit === 'months' ? 'meses' : 'años'}` : '-';
        }
        
        document.getElementById('compound-result-compounding').textContent = resultCompounding !== null ? 
            `${resultCompounding}` : '-';
        document.getElementById('compound-result-amount').textContent = resultAmount !== null ? 
            `$${resultAmount.toFixed(2)}` : '-';
        document.getElementById('compound-result-interest').textContent = resultInterest !== null ? 
            `$${resultInterest.toFixed(2)}` : '-';
        
        document.getElementById('compound-result').classList.add('active');
        showNotification('Cálculo compuesto completado');
        console.log('Cálculo compuesto completado');
        
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 1000);
}

// Simulador de Crédito
function calculateCredit() {
    console.log('Calculando crédito...');
    
    // Validar campos antes de calcular
    if (!validateAllFields('credit')) {
        showNotification('Corrige los errores en los campos antes de calcular', 'error');
        return;
    }
    
    const btn = document.getElementById('credit-calculate');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="loading"></span> Generando tabla...';
    btn.disabled = true;
    
    setTimeout(() => {
        // Obtener valores
        const amount = parseFloat(document.getElementById('credit-amount').value);
        const rate = parseFloat(document.getElementById('credit-rate').value);
        const time = parseFloat(document.getElementById('credit-time').value);
        const timeUnit = document.getElementById('credit-time-unit').value;
        const type = document.getElementById('credit-type').value;
        
        console.log('Valores crédito:', {amount, rate, time, timeUnit, type});
        
        // Validar entradas
        if (!amount || amount <= 0) {
            showNotification('Ingrese un monto válido', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
            return;
        }
        
        if (!rate || rate <= 0) {
            showNotification('Ingrese una tasa de interés válida', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
            return;
        }
        
        if (!time || time <= 0) {
            showNotification('Ingrese un tiempo válido', 'error');
            btn.innerHTML = originalText;
            btn.disabled = false;
            return;
        }
        
        // Calcular según el tipo de tabla
        // Convertir tiempo a meses para el cálculo
        const totalMonths = timeUnit === 'months' ? time : time * 12;
        const monthlyRate = rate / 100 / 12; // Siempre usamos pagos mensuales
        
        let paymentSchedule = [];
        let totalInterest = 0;
        let monthlyPayment = 0;
        
        if (type === 'french') {
            // Tabla Francesa: Cuota constante
            monthlyPayment = amount * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                            (Math.pow(1 + monthlyRate, totalMonths) - 1);
            
            let balance = amount;
            
            for (let i = 1; i <= totalMonths; i++) {
                const interest = balance * monthlyRate;
                const principal = monthlyPayment - interest;
                balance -= principal;
                
                paymentSchedule.push({
                    period: i,
                    payment: monthlyPayment,
                    principal: principal,
                    interest: interest,
                    balance: balance > 0 ? balance : 0
                });
                
                totalInterest += interest;
            }
        } else {
            // Tabla Alemana: Cuota de capital constante
            const principalPayment = amount / totalMonths;
            let balance = amount;
            
            for (let i = 1; i <= totalMonths; i++) {
                const interest = balance * monthlyRate;
                const payment = principalPayment + interest;
                balance -= principalPayment;
                
                paymentSchedule.push({
                    period: i,
                    payment: payment,
                    principal: principalPayment,
                    interest: interest,
                    balance: balance > 0 ? balance : 0
                });
                
                totalInterest += interest;
                monthlyPayment = i === 1 ? payment : monthlyPayment;
            }
        }
        
        // Mostrar resumen
        document.getElementById('credit-result-amount').textContent = `$${amount.toFixed(2)}`;
        document.getElementById('credit-result-rate').textContent = `${rate.toFixed(2)}%`;
        document.getElementById('credit-result-time').textContent = `${time} ${timeUnit === 'months' ? 'meses' : 'años'}`;
        document.getElementById('credit-result-total-payments').textContent = totalMonths;
        document.getElementById('credit-result-monthly-payment').textContent = `$${monthlyPayment.toFixed(2)}`;
        document.getElementById('credit-result-total-interest').textContent = `$${totalInterest.toFixed(2)}`;
        document.getElementById('credit-result-total-amount').textContent = `$${(amount + totalInterest).toFixed(2)}`;
        
        // Generar tabla de amortización
        const tableBody = document.getElementById('credit-table-body');
        tableBody.innerHTML = '';
        
        paymentSchedule.forEach(payment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${payment.period}</td>
                <td>$${payment.payment.toFixed(2)}</td>
                <td>$${payment.principal.toFixed(2)}</td>
                <td>$${payment.interest.toFixed(2)}</td>
                <td>$${payment.balance.toFixed(2)}</td>
            `;
            tableBody.appendChild(row);
        });
        
        document.getElementById('credit-result').classList.add('active');
        showNotification(' Tabla de amortización generada');
        console.log('Cálculo de crédito completado');
        
        btn.innerHTML = originalText;
        btn.disabled = false;
    }, 1500);
}