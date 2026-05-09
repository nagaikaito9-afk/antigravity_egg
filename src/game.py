import pygame
import time
import math
from .config import *
from .pet import Pet
from .ui import UIManager

class Game:
    def __init__(self, screen):
        self.screen = screen
        self.clock = pygame.time.Clock()
        self.running = True
        
        self.pet = Pet()
        self.ui = UIManager()
        
        self.last_tick_time = pygame.time.get_ticks()
        self.last_decay_time = pygame.time.get_ticks()
        
        self.ui.add_log("Game Started.")
        self.ui.add_log(f"Stage: {self.pet.stage}")

    def run(self):
        while self.running:
            self._handle_events()
            self._update()
            self._draw()
            self.clock.tick(FPS)
            
        self.pet.save()

    def _handle_events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
                
            self.ui.handle_event(event, self.pet)

    def _update(self):
        current_time = pygame.time.get_ticks()
        
        # Game Tick (Age and Evolution)
        if current_time - self.last_tick_time >= TICK_RATE:
            old_stage = self.pet.stage
            self.pet.update_tick()
            if old_stage != self.pet.stage:
                self.ui.add_log(f"Evolved to {self.pet.stage}!")
            self.last_tick_time = current_time
            
        # Decay Tick (Hunger, Happiness drop)
        if current_time - self.last_decay_time >= DECAY_RATE:
            self.pet.apply_decay()
            if self.pet.hunger == 0:
                self.ui.add_log("Pet is starving!")
            if self.pet.happiness == 0:
                self.ui.add_log("Pet needs attention!")
            if self.pet.is_sick and self.pet.health > 0:
                self.ui.add_log("Pet is sick!")
            if self.pet.is_dead:
                self.ui.add_log("Pet has passed away...")
            self.last_decay_time = current_time

    def _draw_pet_area(self, surface):
        # Draw Center Area Background
        center_rect = pygame.Rect(LEFT_PANEL_WIDTH, 0, CENTER_PANEL_WIDTH, SCREEN_HEIGHT)
        pygame.draw.rect(surface, COLOR_BG, center_rect)
        
        # Center coordinates
        cx = LEFT_PANEL_WIDTH + CENTER_PANEL_WIDTH // 2
        cy = SCREEN_HEIGHT // 2
        
        if self.pet.is_dead:
            # Draw a tombstone
            pygame.draw.rect(surface, (100, 100, 100), (cx - 30, cy - 40, 60, 80), border_radius=10)
            font = pygame.font.SysFont("Courier New", 20, bold=True)
            text = font.render("RIP", True, (255, 255, 255))
            surface.blit(text, text.get_rect(center=(cx, cy - 10)))
            return

        # Simple procedurally drawn pet
        t = pygame.time.get_ticks() / 1000.0
        
        # Bobbing animation if awake
        bob_y = math.sin(t * 5) * 5 if not self.pet.is_sleeping else 0
        
        # Pet Size based on weight (min 20, max 100)
        size = int(max(20, min(100, self.pet.weight)))
        
        # Color based on stage
        color = (200, 200, 200) # Egg
        if "Baby" in self.pet.stage:
            color = (255, 200, 200)
        elif "Teen" in self.pet.stage:
            color = (150, 200, 255) if "Good" in self.pet.stage else (100, 100, 150)
        elif "Adult" in self.pet.stage:
            if "Hero" in self.pet.stage: color = (255, 215, 0)
            elif "Villain" in self.pet.stage: color = (139, 0, 0)
            elif "Chubby" in self.pet.stage: color = (255, 182, 193)
            else: color = (200, 255, 200)
            
        pet_y = cy + bob_y
            
        # Draw Body
        pygame.draw.circle(surface, color, (int(cx), int(pet_y)), size)
        
        # Draw Face
        if not self.pet.is_sleeping:
            # Eyes
            eye_color = (0, 0, 0) if not self.pet.is_sick else (255, 0, 0)
            pygame.draw.circle(surface, eye_color, (int(cx - size*0.3), int(pet_y - size*0.2)), max(2, int(size*0.1)))
            pygame.draw.circle(surface, eye_color, (int(cx + size*0.3), int(pet_y - size*0.2)), max(2, int(size*0.1)))
            # Mouth
            if self.pet.happiness > 50:
                pygame.draw.arc(surface, (0, 0, 0), (cx - size*0.3, pet_y, size*0.6, size*0.3), math.pi, 2*math.pi, 2)
            else:
                pygame.draw.line(surface, (0, 0, 0), (cx - size*0.2, pet_y + size*0.2), (cx + size*0.2, pet_y + size*0.2), 2)
        else:
            # Sleeping eyes
            pygame.draw.line(surface, (0, 0, 0), (cx - size*0.4, pet_y - size*0.2), (cx - size*0.2, pet_y - size*0.2), 2)
            pygame.draw.line(surface, (0, 0, 0), (cx + size*0.2, pet_y - size*0.2), (cx + size*0.4, pet_y - size*0.2), 2)
            
            # Zzz
            font = pygame.font.SysFont("Courier New", 20, bold=True)
            zzz = font.render("Zzz", True, (200, 200, 200))
            surface.blit(zzz, (cx + size*0.5, pet_y - size - 20))
            
        # Draw Sick icon
        if self.pet.is_sick:
            font = pygame.font.SysFont("Courier New", 24, bold=True)
            sick_mark = font.render("!", True, COLOR_HEALTH)
            surface.blit(sick_mark, (cx + size*0.5, pet_y - size*0.8))

        # Draw Poop
        for i in range(self.pet.poop_count):
            px = cx + 50 + (i * 30) - (100 if i % 2 == 0 else 0)
            py = cy + size + 10
            pygame.draw.circle(surface, COLOR_POOP, (int(px), int(py)), 10)
            pygame.draw.circle(surface, COLOR_POOP, (int(px), int(py - 8)), 6)

    def _draw(self):
        self.screen.fill(COLOR_BG)
        
        # 1. Draw UI (Left and Right panels)
        self.ui.draw(self.screen, self.pet)
        
        # 2. Draw Pet (Center panel)
        self._draw_pet_area(self.screen)
        
        pygame.display.flip()
