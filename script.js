/**
 * Premium Calculator Application
 * Calculatrice moderne avec design glassmorphism et micro-interactions
 */

class PremiumCalculator {
    constructor() {
        // État de la calculatrice
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.expression = '';
        
        // Éléments DOM
        this.display = document.getElementById('display');
        this.expressionDisplay = document.getElementById('expression');
        
        // Initialisation
        this.init();
    }
    
    /**
     * Initialise la calculatrice
     */
    init() {
        this.addEventListeners();
        this.updateDisplay();
        this.addKeyboardSupport();
    }
    
    /**
     * Ajoute les écouteurs d'événements pour tous les boutons
     */
    addEventListeners() {
        // Sélectionner tous les boutons
        const buttons = document.querySelectorAll('button[data-action]');
        
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleButtonClick(e.target);
                this.addButtonAnimation(e.target);
            });
            
            // Effet de vibration au survol (optionnel)
            button.addEventListener('mouseenter', () => {
                this.addHoverEffect(button);
            });
        });
    }
    
    /**
     * Gère les clics sur les boutons
     */
    handleButtonClick(button) {
        const action = button.dataset.action;
        
        switch (action) {
            case 'number':
                this.inputNumber(button.dataset.number);
                break;
            case 'decimal':
                this.inputDecimal();
                break;
            case 'operator':
                this.inputOperator(button.dataset.operator);
                break;
            case 'equals':
                this.calculate();
                break;
            case 'clear':
                this.clear();
                break;
            case 'delete':
                this.delete();
                break;
            case 'percent':
                this.percent();
                break;
        }
        
        this.updateDisplay();
    }
    
    /**
     * Saisie d'un nombre
     */
    inputNumber(number) {
        if (this.waitingForOperand) {
            this.currentInput = number;
            this.waitingForOperand = false;
        } else {
            this.currentInput = this.currentInput === '0' ? number : this.currentInput + number;
        }
        
        // Limiter la longueur de l'affichage
        if (this.currentInput.length > 12) {
            this.currentInput = this.currentInput.slice(0, 12);
        }
    }
    
    /**
     * Saisie du point décimal
     */
    inputDecimal() {
        if (this.waitingForOperand) {
            this.currentInput = '0.';
            this.waitingForOperand = false;
        } else if (this.currentInput.indexOf('.') === -1) {
            this.currentInput += '.';
        }
    }
    
    /**
     * Saisie d'un opérateur
     */
    inputOperator(nextOperator) {
        const inputValue = parseFloat(this.currentInput);
        
        if (this.previousInput === '') {
            this.previousInput = inputValue;
        } else if (this.operator) {
            const currentValue = this.previousInput || 0;
            const newValue = this.performCalculation();
            
            if (newValue === null) return; // Erreur de calcul
            
            this.currentInput = String(newValue);
            this.previousInput = newValue;
        }
        
        this.waitingForOperand = true;
        this.operator = nextOperator;
        
        // Mettre à jour l'expression
        this.updateExpression();
    }
    
    /**
     * Effectue le calcul
     */
    calculate() {
        if (this.operator && !this.waitingForOperand) {
            const newValue = this.performCalculation();
            
            if (newValue === null) return; // Erreur de calcul
            
            this.currentInput = String(newValue);
            this.previousInput = '';
            this.operator = null;
            this.waitingForOperand = true;
            this.expression = '';
            
            // Animation spéciale pour le bouton equals
            this.animateEquals();
        }
    }
    
    /**
     * Effectue le calcul mathématique
     */
    performCalculation() {
        const prev = parseFloat(this.previousInput);
        const current = parseFloat(this.currentInput);
        
        if (isNaN(prev) || isNaN(current)) return null;
        
        let result;
        
        switch (this.operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    this.showError('Division par zéro');
                    return null;
                }
                result = prev / current;
                break;
            default:
                return null;
        }
        
        // Arrondir le résultat pour éviter les erreurs de précision
        result = Math.round((result + Number.EPSILON) * 100000000) / 100000000;
        
        // Limiter la longueur du résultat
        if (result.toString().length > 12) {
            if (Math.abs(result) >= 1e12 || Math.abs(result) < 1e-6) {
                result = result.toExponential(6);
            } else {
                result = parseFloat(result.toPrecision(12));
            }
        }
        
        return result;
    }
    
    /**
     * Efface tout
     */
    clear() {
        this.currentInput = '0';
        this.previousInput = '';
        this.operator = null;
        this.waitingForOperand = false;
        this.expression = '';
        
        // Animation de clear
        this.animateClear();
    }
    
    /**
     * Supprime le dernier caractère
     */
    delete() {
        if (this.currentInput.length > 1) {
            this.currentInput = this.currentInput.slice(0, -1);
        } else {
            this.currentInput = '0';
        }
        
        // Animation de suppression
        this.animateDelete();
    }
    
    /**
     * Calcule le pourcentage
     */
    percent() {
        const value = parseFloat(this.currentInput);
        if (!isNaN(value)) {
            this.currentInput = String(value / 100);
        }
    }
    
    /**
     * Met à jour l'affichage
     */
    updateDisplay() {
        // Formater le nombre pour l'affichage
        let displayValue = this.currentInput;
        
        // Ajouter des espaces pour les milliers si c'est un nombre entier
        if (!displayValue.includes('.') && !displayValue.includes('e')) {
            const num = parseFloat(displayValue);
            if (!isNaN(num) && Math.abs(num) >= 1000) {
                displayValue = num.toLocaleString('fr-FR');
            }
        }
        
        this.display.textContent = displayValue;
        this.expressionDisplay.textContent = this.expression;
        
        // Animation de mise à jour
        this.animateDisplay();
    }
    
    /**
     * Met à jour l'expression affichée
     */
    updateExpression() {
        if (this.operator && this.previousInput !== '') {
            this.expression = `${this.formatNumber(this.previousInput)} ${this.operator}`;
        }
    }
    
    /**
     * Formate un nombre pour l'affichage
     */
    formatNumber(num) {
        const number = parseFloat(num);
        if (number >= 1000 && !num.includes('.')) {
            return number.toLocaleString('fr-FR');
        }
        return num;
    }
    
    /**
     * Affiche une erreur
     */
    showError(message) {
        this.display.textContent = 'Erreur';
        this.expressionDisplay.textContent = message;
        
        // Animation d'erreur
        this.animateError();
        
        // Réinitialiser après 2 secondes
        setTimeout(() => {
            this.clear();
            this.updateDisplay();
        }, 2000);
    }
    
    /**
     * Support du clavier
     */
    addKeyboardSupport() {
        document.addEventListener('keydown', (e) => {
            e.preventDefault();
            
            const key = e.key;
            
            // Nombres
            if (key >= '0' && key <= '9') {
                this.inputNumber(key);
            }
            // Opérateurs
            else if (key === '+') {
                this.inputOperator('+');
            }
            else if (key === '-') {
                this.inputOperator('-');
            }
            else if (key === '*') {
                this.inputOperator('×');
            }
            else if (key === '/') {
                this.inputOperator('÷');
            }
            // Autres touches
            else if (key === '.') {
                this.inputDecimal();
            }
            else if (key === 'Enter' || key === '=') {
                this.calculate();
            }
            else if (key === 'Escape' || key === 'c' || key === 'C') {
                this.clear();
            }
            else if (key === 'Backspace') {
                this.delete();
            }
            else if (key === '%') {
                this.percent();
            }
            
            this.updateDisplay();
        });
    }
    
    // === ANIMATIONS ET MICRO-INTERACTIONS ===
    
    /**
     * Animation des boutons au clic
     */
    addButtonAnimation(button) {
        button.classList.add('vibrate');
        setTimeout(() => {
            button.classList.remove('vibrate');
        }, 100);
    }
    
    /**
     * Effet de survol
     */
    addHoverEffect(button) {
        // Effet de lueur subtile
        button.style.boxShadow = '0 0 20px rgba(139, 92, 246, 0.3)';
        setTimeout(() => {
            button.style.boxShadow = '';
        }, 200);
    }
    
    /**
     * Animation de l'affichage
     */
    animateDisplay() {
        this.display.style.transform = 'scale(1.02)';
        setTimeout(() => {
            this.display.style.transform = 'scale(1)';
        }, 100);
    }
    
    /**
     * Animation du bouton equals
     */
    animateEquals() {
        const equalsBtn = document.querySelector('[data-action="equals"]');
        equalsBtn.style.transform = 'scale(1.1)';
        equalsBtn.style.boxShadow = '0 0 30px rgba(236, 72, 153, 0.6)';
        
        setTimeout(() => {
            equalsBtn.style.transform = '';
            equalsBtn.style.boxShadow = '';
        }, 200);
    }
    
    /**
     * Animation du bouton clear
     */
    animateClear() {
        const clearBtn = document.querySelector('[data-action="clear"]');
        clearBtn.style.transform = 'rotate(360deg)';
        
        setTimeout(() => {
            clearBtn.style.transform = '';
        }, 300);
    }
    
    /**
     * Animation du bouton delete
     */
    animateDelete() {
        const deleteBtn = document.querySelector('[data-action="delete"]');
        deleteBtn.style.transform = 'translateX(-5px)';
        
        setTimeout(() => {
            deleteBtn.style.transform = '';
        }, 150);
    }
    
    /**
     * Animation d'erreur
     */
    animateError() {
        this.display.style.color = '#EF4444';
        this.display.style.textShadow = '0 0 20px rgba(239, 68, 68, 0.5)';
        
        // Faire clignoter
        let blinks = 0;
        const blinkInterval = setInterval(() => {
            this.display.style.opacity = this.display.style.opacity === '0.5' ? '1' : '0.5';
            blinks++;
            
            if (blinks >= 6) {
                clearInterval(blinkInterval);
                this.display.style.opacity = '1';
                this.display.style.color = '';
                this.display.style.textShadow = '';
            }
        }, 200);
    }
    
    /**
     * Animation de démarrage
     */
    startupAnimation() {
        const calculator = document.querySelector('.calculator-container');
        calculator.style.transform = 'scale(0.8) translateY(50px)';
        calculator.style.opacity = '0';
        
        setTimeout(() => {
            calculator.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            calculator.style.transform = 'scale(1) translateY(0)';
            calculator.style.opacity = '1';
        }, 100);
    }
}

// Initialiser la calculatrice quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new PremiumCalculator();
    
    // Animation de démarrage
    calculator.startupAnimation();
    
    // Exposer globalement pour le débogage
    window.calculator = calculator;
});

// Gestion des erreurs globales
window.addEventListener('error', (e) => {
    console.error('Erreur dans la calculatrice:', e.error);
});

// Optimisation des performances
if ('serviceWorker' in navigator) {
    // Possibilité d'ajouter un service worker pour la mise en cache
}

// Gestion de la visibilité de la page
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause des animations si nécessaire
    } else {
        // Reprendre les animations
    }
});

