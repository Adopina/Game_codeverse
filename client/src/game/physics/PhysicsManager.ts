import RAPIER from '@dimforge/rapier3d-compat';

class PhysicsManager {
  private static instance: PhysicsManager;
  public world: RAPIER.World | null = null;
  public isReady: boolean = false;
  private groundBodies: RAPIER.Collider[] = [];

  private constructor() {}

  public static getInstance(): PhysicsManager {
    if (!PhysicsManager.instance) {
      PhysicsManager.instance = new PhysicsManager();
    }
    return PhysicsManager.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isReady) return;

    try {
      await RAPIER.init();
      const gravity = { x: 0.0, y: -9.81, z: 0.0 };
      this.world = new RAPIER.World(gravity);
      this.isReady = true;
      console.log('✅ Rapier3D Physics initialized successfully');
    } catch (err) {
      console.warn('⚠️ Rapier3D Wasm initialization fallback to kinematic raycaster:', err);
      this.isReady = false;
    }
  }

  public step(deltaTime: number): void {
    if (this.world && this.isReady) {
      // Fixed timestep clamp
      this.world.timestep = Math.min(deltaTime, 0.1);
      this.world.step();
    }
  }

  public registerGround(collider: RAPIER.Collider): void {
    this.groundBodies.push(collider);
  }
}

export const physicsManager = PhysicsManager.getInstance();
