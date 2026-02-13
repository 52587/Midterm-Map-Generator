
const TILE_SIZE = 20; 
const GRID_WIDTH = 50;
const GRID_HEIGHT = 40;

const TILE_TYPE = {
    EMPTY: 0,
    FLOOR: 1,
    WALL: 2,
    DOOR: 3,
    CORE_FLOOR: 4,
    OBJ_FLOOR: 5,
    HALLWAY_FLOOR: 6
};

const DIRS = [
    { x: 0, y: -1 }, 
    { x: 1, y: 0 },  
    { x: 0, y: 1 },  
    { x: -1, y: 0 }  
];

const THEMES = {
    military: {
        bg: "#0f172a",
        wall: "#334155",
        floor: "#94a3b8",
        core: "#3b82f6",
        objective: "#ef4444",
        hallway: "#64748b",
        door: "#f59e0b"
    },
    lab: {
        bg: "#ffffff",
        wall: "#1e293b",
        floor: "#e2e8f0",
        core: "#06b6d4",
        objective: "#10b981",
        hallway: "#cbd5e1",
        door: "#6366f1"
    },
    ruins: {
        bg: "#27272a",
        wall: "#44403c",
        floor: "#78716c",
        core: "#d97706",
        objective: "#a8a29e",
        hallway: "#57534e",
        door: "#713f12"
    }
};

class MapGenerator {
    constructor() {
        this.grid = [];
        this.rooms = [];
    }

    initializeGrid() {
        this.grid = new Array(GRID_HEIGHT).fill(0).map(() => new Array(GRID_WIDTH).fill(TILE_TYPE.EMPTY));
        this.rooms = [];
    }

    generate(settings) {
        this.initializeGrid();
        
        const roomCount = parseInt(settings.roomCount) || 20;
        const hallwayChance = settings.hallwayChance !== undefined ? settings.hallwayChance : 0.3;
        
        const core = {
            x: Math.floor(GRID_WIDTH / 2) - 2,
            y: Math.floor(GRID_HEIGHT / 2) - 2,
            w: 5,
            h: 5,
            type: 'CORE'
        };
        this.placeRoom(core, TILE_TYPE.CORE_FLOOR);
        this.rooms.push(core);

        let currentRooms = 1;
        let attempts = 0;
        const maxAttempts = 1000;

        while (currentRooms < roomCount && attempts < maxAttempts) {
            attempts++;
            
            const parentRoom = this.rooms[Math.floor(Math.random() * this.rooms.length)];
            
            // Rule: No hallway-to-hallway connections
            let isHallway = Math.random() < hallwayChance;
            if (parentRoom.type === 'HALLWAY') {
                isHallway = false;
            }

            const dir = DIRS[Math.floor(Math.random() * DIRS.length)];
            
            const { room: newRoom, tileType } = this.calculateNewRoom(parentRoom, isHallway, dir);

            if (!this.isValid(newRoom)) continue;

            if (newRoom.type === 'HALLWAY') {
                const childDir = dir; 
                
                const isChildHallway = false;
                const { room: childRoom, tileType: childTileType } = this.calculateNewRoom(newRoom, isChildHallway, childDir);
                
                if (this.isValid(childRoom)) {
                    this.placeRoom(newRoom, tileType);
                    this.createDoor(parentRoom, newRoom, dir);
                    this.rooms.push(newRoom);
                    
                    this.placeRoom(childRoom, childTileType);
                    this.createDoor(newRoom, childRoom, childDir);
                    this.rooms.push(childRoom);
                    
                    currentRooms += 2;
                } else {
                }

            } else {
                this.placeRoom(newRoom, tileType);
                this.createDoor(parentRoom, newRoom, dir);
                this.rooms.push(newRoom);
                currentRooms++;
            }
        }

        if (this.rooms.length > 1) {
            const lastRoom = this.rooms[this.rooms.length - 1];
            lastRoom.type = 'OBJECTIVE';
            this.fillRoom(lastRoom, TILE_TYPE.OBJ_FLOOR);
            console.log("Objective placed at", lastRoom);
        }

        return { grid: this.grid, rooms: this.rooms };
    }

    isValid(room) {
        if (room.x < 1 || room.y < 1 || room.x + room.w >= GRID_WIDTH - 1 || room.y + room.h >= GRID_HEIGHT - 1) {
            return false;
        }

        for (const r of this.rooms) {
            if (
                room.x < r.x + r.w + 1 &&
                room.x + room.w + 1 > r.x &&
                room.y < r.y + r.h + 1 &&
                room.y + room.h + 1 > r.y
            ) {
                return false;
            }
        }
        return true;
    }

    placeRoom(room, floorType) {
        for (let y = room.y - 1; y < room.y + room.h + 1; y++) {
            for (let x = room.x - 1; x < room.x + room.w + 1; x++) {
                if (this.grid[y] && this.grid[y][x] !== undefined) {
                    if (this.grid[y][x] === TILE_TYPE.EMPTY) {
                        this.grid[y][x] = TILE_TYPE.WALL;
                    }
                }
            }
        }

        this.fillRoom(room, floorType);
    }

    fillRoom(room, floorType) {
        for (let y = room.y; y < room.y + room.h; y++) {
            for (let x = room.x; x < room.x + room.w; x++) {
                this.grid[y][x] = floorType;
            }
        }
    }

    createDoor(r1, r2, dir) {
        
        let doorX, doorY;
        
        if (dir.x === 0 && dir.y === -1) { 
            doorY = r1.y - 1;
            const startX = Math.max(r1.x, r2.x);
            const endX = Math.min(r1.x + r1.w, r2.x + r2.w);
            doorX = Math.floor((startX + endX) / 2);
        } else if (dir.x === 1 && dir.y === 0) { 
            doorX = r1.x + r1.w;
            const startY = Math.max(r1.y, r2.y);
            const endY = Math.min(r1.y + r1.h, r2.y + r2.h);
            doorY = Math.floor((startY + endY) / 2);
        } else if (dir.x === 0 && dir.y === 1) { 
            doorY = r1.y + r1.h;
            const startX = Math.max(r1.x, r2.x);
            const endX = Math.min(r1.x + r1.w, r2.x + r2.w);
            doorX = Math.floor((startX + endX) / 2);
        } else if (dir.x === -1 && dir.y === 0) { 
            doorX = r1.x - 1;
            const startY = Math.max(r1.y, r2.y);
            const endY = Math.min(r1.y + r1.h, r2.y + r2.h);
            doorY = Math.floor((startY + endY) / 2);
        }

        if (this.grid[doorY] && this.grid[doorY][doorX] !== undefined) {
             this.grid[doorY][doorX] = TILE_TYPE.DOOR;
        }
    }

    calculateNewRoom(parentRoom, isHallway, dir) {
        let newW, newH;
        let roomType = 'NORMAL';
        let tileType = TILE_TYPE.FLOOR;

        if (isHallway) {
            roomType = 'HALLWAY';
            tileType = TILE_TYPE.HALLWAY_FLOOR;
            const isVerticalMovement = (dir.y !== 0);
            
            if (!isVerticalMovement) { 
                 newW = Math.floor(Math.random() * 6) + 6; 
                 newH = 2; 
            } else { 
                 newW = 2; 
                 newH = Math.floor(Math.random() * 6) + 6; 
            }
        } else {
             newW = Math.floor(Math.random() * 4) + 4; 
             newH = Math.floor(Math.random() * 4) + 4; 
        }
        
        let newX, newY;
        
        if (dir.x === 0 && dir.y === -1) { 
            newX = parentRoom.x + Math.floor(Math.random() * (parentRoom.w - newW)); 
            newY = parentRoom.y - newH - 1; 
        } else if (dir.x === 1 && dir.y === 0) { 
            newX = parentRoom.x + parentRoom.w + 1;
            newY = parentRoom.y + Math.floor(Math.random() * (parentRoom.h - newH));
        } else if (dir.x === 0 && dir.y === 1) { 
            newX = parentRoom.x + Math.floor(Math.random() * (parentRoom.w - newW));
            newY = parentRoom.y + parentRoom.h + 1;
        } else if (dir.x === -1 && dir.y === 0) { 
            newX = parentRoom.x - newW - 1;
            newY = parentRoom.y + Math.floor(Math.random() * (parentRoom.h - newH));
        }

        newX = Math.floor(newX);
        newY = Math.floor(newY);

        return { 
            room: { x: newX, y: newY, w: newW, h: newH, type: roomType },
            tileType: tileType
        };
    }

    getRoomCount(scale) {
        // Deprecated but kept for compatibility if needed, 
        // logic moved to generate()
        return 20; 
    }
}

class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
    }

    resize() {
        this.canvas.width = GRID_WIDTH * TILE_SIZE;
        this.canvas.height = GRID_HEIGHT * TILE_SIZE;
    }

    draw(data, themeName = 'military') {
        const { grid } = data;
        const ctx = this.ctx;
        const colors = THEMES[themeName] || THEMES['military'];
        
        ctx.fillStyle = colors.bg;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        for (let y = 0; y < grid.length; y++) {
            for (let x = 0; x < grid[y].length; x++) {
                const cell = grid[y][x];
                const px = x * TILE_SIZE;
                const py = y * TILE_SIZE;

                if (cell === TILE_TYPE.EMPTY) continue;

                switch(cell) {
                    case TILE_TYPE.WALL:
                        ctx.fillStyle = colors.wall;
                        break;
                    case TILE_TYPE.FLOOR:
                        ctx.fillStyle = colors.floor;
                        break;
                    case TILE_TYPE.CORE_FLOOR:
                        ctx.fillStyle = colors.core;
                        break;
                    case TILE_TYPE.OBJ_FLOOR:
                        ctx.fillStyle = colors.objective;
                        break;
                    case TILE_TYPE.HALLWAY_FLOOR:
                        ctx.fillStyle = colors.hallway;
                        break;
                    case TILE_TYPE.DOOR:
                        ctx.fillStyle = colors.door;
                        break;
                }
                
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                
                ctx.strokeStyle = "rgba(0,0,0,0.1)"; 
                ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const generator = new MapGenerator();
    const renderer = new Renderer('mapCanvas');
    
    const generateBtn = document.getElementById('generateBtn');
    const exportBtn = document.getElementById('exportBtn');
    
    const scaleInput = document.getElementById('scale');
    const scaleDisplay = document.getElementById('scaleDisplay');
    
    const hallwayInput = document.getElementById('hallwayChance');
    const hallwayDisplay = document.getElementById('hallwayDisplay');
    
    const themeSelect = document.getElementById('theme');
    const statusMsg = document.getElementById('status-msg');

    function runGeneration() {
        const roomCount = parseInt(scaleInput.value);
        const hallwayChance = parseInt(hallwayInput.value) / 100;
        const theme = themeSelect.value;
        
        scaleDisplay.innerText = roomCount;
        hallwayDisplay.innerText = `${hallwayInput.value}%`;

        const data = generator.generate({ roomCount, hallwayChance });
        renderer.draw(data, theme);
        
        statusMsg.innerText = `Generated ${data.rooms.length} rooms.`;
    }

    exportBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = `map_${Date.now()}.png`;
        link.href = document.getElementById('mapCanvas').toDataURL();
        link.click();
    });

    generateBtn.addEventListener('click', runGeneration);
    scaleInput.addEventListener('input', () => {
        scaleDisplay.innerText = scaleInput.value;
    });
    hallwayInput.addEventListener('input', () => {
        hallwayDisplay.innerText = `${hallwayInput.value}%`;
    });
    
    runGeneration();
});