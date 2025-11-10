function bezierPoint(t, p0, p1, p2, p3) {
    const oneMinusT = 1 - t;
    const oneMinusT2 = oneMinusT * oneMinusT;
    const oneMinusT3 = oneMinusT2 * oneMinusT;
    const t2 = t * t;
    const t3 = t2 * t;
    
    return {
        x: oneMinusT3 * p0.x + 
           3 * oneMinusT2 * t * p1.x + 
           3 * oneMinusT * t2 * p2.x + 
           t3 * p3.x,
        y: oneMinusT3 * p0.y + 
           3 * oneMinusT2 * t * p1.y + 
           3 * oneMinusT * t2 * p2.y + 
           t3 * p3.y
    };
}


function bezierTangent(t, p0, p1, p2, p3) {
    const oneMinusT = 1 - t;
    const oneMinusT2 = oneMinusT * oneMinusT;
    const t2 = t * t;
    
    return {
        x: 3 * oneMinusT2 * (p1.x - p0.x) + 
           6 * oneMinusT * t * (p2.x - p1.x) + 
           3 * t2 * (p3.x - p2.x),
        y: 3 * oneMinusT2 * (p1.y - p0.y) + 
           6 * oneMinusT * t * (p2.y - p1.y) + 
           3 * t2 * (p3.y - p2.y)
    };
}


function normalizeVector(vector) {
    const magnitude = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    if (magnitude === 0) return { x: 0, y: 0 };
    return {
        x: vector.x / magnitude,
        y: vector.y / magnitude
    };
}




class ControlPoint {
    constructor(x, y, isFixed = false) {
        this.position = { x, y };
        this.velocity = { x: 0, y: 0 };
        this.target = { x, y };
        this.isFixed = isFixed;
        
        // Spring physics constants
        // Higher values make the spring more responsive and visible
        this.springConstant = 8.0;   // Spring stiffness (k) - increased for better responsiveness
        this.damping = 2.5;          // Damping factor - adjusted for smooth, visible motion
    }
    

    update(deltaTime) {
        if (this.isFixed) return;
        
        // 1. Calculate displacement from target
        const dx = this.position.x - this.target.x;
        const dy = this.position.y - this.target.y;
        
        // 2. Calculate acceleration using the assignment's formula:
        //    acceleration = -k * displacement - damping * velocity
        const accelerationX = -this.springConstant * dx - this.damping * this.velocity.x;
        const accelerationY = -this.springConstant * dy - this.damping * this.velocity.y;
        
        // 3. Update velocity (scaled by deltaTime for frame-rate independence)
        this.velocity.x += accelerationX * deltaTime;
        this.velocity.y += accelerationY * deltaTime;
        
        // 4. Update position (scaled by deltaTime for frame-rate independence)
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
    }


    setTarget(x, y) {
        this.target.x = x;
        this.target.y = y;
    }
}


class BezierCurveRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Initialize control points
        // P0 and P3 are fixed endpoints, P1 and P2 are dynamic
        this.controlPoints = [
            new ControlPoint(100, this.height / 2, true),  // P0 - fixed
            new ControlPoint(300, 200, false),             // P1 - dynamic
            new ControlPoint(500, 400, false),             // P2 - dynamic
            new ControlPoint(700, this.height / 2, true)   // P3 - fixed
        ];
        
        // Mouse interaction
        this.mouse = { x: this.width / 2, y: this.height / 2 };
        this.setupMouseTracking();
        
        // Curve sampling parameters
        this.curveResolution = 0.01;  // Small t increment for smooth curve
        this.tangentInterval = 0.1;   // Draw tangent every 10% along curve
        this.tangentLength = 40;      // Visual length of tangent lines
        
        // FPS tracking
        this.fps = 60;
        this.lastFrameTime = performance.now();
        this.frameCount = 0;
        this.fpsUpdateTime = 0;
        
        // Start animation loop
        this.animate();
    }
    

    setupMouseTracking() {
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouse.x = e.clientX - rect.left;
            this.mouse.y = e.clientY - rect.top;
        });
        
        // Handle mouse leaving canvas
        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.x = this.width / 2;
            this.mouse.y = this.height / 2;
        });
    }
    

    update(deltaTime) {
        // Update P1 target based on mouse position
        // Add some offset to create interesting motion
        const p1OffsetX = (this.mouse.x - this.width / 2) * 0.5;
        const p1OffsetY = (this.mouse.y - this.height / 2) * 0.5;
        this.controlPoints[1].setTarget(
            300 + p1OffsetX,
            200 + p1OffsetY
        );
        
        // Update P2 target with inverted offset for rope-like behavior
        const p2OffsetX = -(this.mouse.x - this.width / 2) * 0.5;
        const p2OffsetY = -(this.mouse.y - this.height / 2) * 0.5;
        this.controlPoints[2].setTarget(
            500 + p2OffsetX,
            400 + p2OffsetY
        );
        
        // Update all control points with spring physics
        this.controlPoints.forEach(cp => cp.update(deltaTime));
    }
    

    render() {
        // Clear canvas with fade effect for motion trail
        this.ctx.fillStyle = 'rgba(26, 26, 46, 0.3)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw control point connections (construction lines)
        this.drawConstructionLines();
        
        // Draw the Bézier curve
        this.drawBezierCurve();
        
        // Draw tangent vectors
        this.drawTangents();
        
        // Draw control points
        this.drawControlPoints();
    }
    

    drawConstructionLines() {
        this.ctx.strokeStyle = 'rgba(100, 100, 120, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        
        for (let i = 0; i < this.controlPoints.length - 1; i++) {
            const p = this.controlPoints[i].position;
            const pNext = this.controlPoints[i + 1].position;
            
            if (i === 0) {
                this.ctx.moveTo(p.x, p.y);
            }
            this.ctx.lineTo(pNext.x, pNext.y);
        }
        
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }
    

    drawBezierCurve() {
        const p0 = this.controlPoints[0].position;
        const p1 = this.controlPoints[1].position;
        const p2 = this.controlPoints[2].position;
        const p3 = this.controlPoints[3].position;
        
        // Create gradient for the curve
        const gradient = this.ctx.createLinearGradient(p0.x, p0.y, p3.x, p3.y);
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(0.5, '#4ecdc4');
        gradient.addColorStop(1, '#45b7d1');
        
        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        this.ctx.beginPath();
        
        // Sample the curve at small increments
        for (let t = 0; t <= 1; t += this.curveResolution) {
            const point = bezierPoint(t, p0, p1, p2, p3);
            
            if (t === 0) {
                this.ctx.moveTo(point.x, point.y);
            } else {
                this.ctx.lineTo(point.x, point.y);
            }
        }
        
        this.ctx.stroke();
    }
    

    drawTangents() {
        const p0 = this.controlPoints[0].position;
        const p1 = this.controlPoints[1].position;
        const p2 = this.controlPoints[2].position;
        const p3 = this.controlPoints[3].position;
        
        this.ctx.strokeStyle = '#ffd700';
        this.ctx.lineWidth = 2;
        this.ctx.lineCap = 'round';
        
        // Draw tangents at intervals along the curve
        for (let t = 0; t <= 1; t += this.tangentInterval) {
            const point = bezierPoint(t, p0, p1, p2, p3);
            const tangent = bezierTangent(t, p0, p1, p2, p3);
            const normalizedTangent = normalizeVector(tangent);
            
            // Draw tangent line
            this.ctx.beginPath();
            this.ctx.moveTo(
                point.x - normalizedTangent.x * this.tangentLength / 2,
                point.y - normalizedTangent.y * this.tangentLength / 2
            );
            this.ctx.lineTo(
                point.x + normalizedTangent.x * this.tangentLength / 2,
                point.y + normalizedTangent.y * this.tangentLength / 2
            );
            this.ctx.stroke();
            
            // Draw arrowhead
            const arrowSize = 8;
            const angle = Math.atan2(normalizedTangent.y, normalizedTangent.x);
            const tipX = point.x + normalizedTangent.x * this.tangentLength / 2;
            const tipY = point.y + normalizedTangent.y * this.tangentLength / 2;
            
            this.ctx.beginPath();
            this.ctx.moveTo(tipX, tipY);
            this.ctx.lineTo(
                tipX - arrowSize * Math.cos(angle - Math.PI / 6),
                tipY - arrowSize * Math.sin(angle - Math.PI / 6)
            );
            this.ctx.moveTo(tipX, tipY);
            this.ctx.lineTo(
                tipX - arrowSize * Math.cos(angle + Math.PI / 6),
                tipY - arrowSize * Math.sin(angle + Math.PI / 6)
            );
            this.ctx.stroke();
        }
    }
    

    drawControlPoints() {
        this.controlPoints.forEach((cp, index) => {
            const pos = cp.position;
            
            // Draw shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(pos.x + 2, pos.y + 2, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw control point
            if (cp.isFixed) {
                this.ctx.fillStyle = '#ff6b6b';
            } else {
                this.ctx.fillStyle = '#4ecdc4';
            }
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Draw border
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
            
            // Draw label
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 12px monospace';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(`P${index}`, pos.x, pos.y);
        });
    }
    

    updateFPS(currentTime) {
        this.frameCount++;
        const elapsed = currentTime - this.fpsUpdateTime;
        
        if (elapsed >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / elapsed);
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
            
            const fpsElement = document.getElementById('fps');
            if (fpsElement) {
                fpsElement.textContent = `${this.fps} FPS`;
                fpsElement.style.color = this.fps >= 55 ? '#00ff88' : '#ff6b6b';
            }
        }
    }
    

    animate() {
        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastFrameTime) / 1000; // Convert to seconds
        this.lastFrameTime = currentTime;
        
        // Update physics
        this.update(deltaTime);
        
        // Render scene
        this.render();
        
        // Update FPS
        this.updateFPS(currentTime);
        
        // Continue animation loop
        requestAnimationFrame(() => this.animate());
    }
}


// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const renderer = new BezierCurveRenderer('canvas');
});
