import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../../components/side-bar/side-bar';
import { NavbarComponent } from '../../components/navbar/navbar';

@Component({
  selector: 'app-dash-board',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, NavbarComponent],
  templateUrl: './dash-board.html',
  styleUrls: ['./dash-board.css'],
})

// class  start now  
export class DashBoard  {
  
}

