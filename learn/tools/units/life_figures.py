"""Small labelled schematics rendered once at notebook build time."""
from math import sin, cos, pi
from matplotlib.patches import Circle, Ellipse, FancyBboxPatch
from matplotlib.figure import Figure

INK, BLUE, RED, GOLD = '#173249', '#097c89', '#c7493c', '#ecae40'


def canvas():
    fig = Figure(figsize=(8, 3.4))
    ax = fig.subplots()
    ax.set(xlim=(0, 12), ylim=(0, 5), aspect='equal')
    ax.axis('off')
    return fig, ax


def label(ax, x, y, text, color=INK):
    ax.text(x, y, text, ha='center', va='center', color=color, fontsize=11, weight='bold')


def arrow(ax, start, end, color=INK):
    ax.annotate('', xy=end, xytext=start, arrowprops=dict(arrowstyle='->', color=color, lw=1.6))


def water():
    fig, ax = canvas()
    for x, y, angle in [(3, 2.5, 0), (8, 2.5, .9)]:
        for a in [angle, angle+1.82]:
            h, k = x+1.55*cos(a), y+1.55*sin(a)
            ax.plot([x,h],[y,k], color=INK, lw=4, zorder=-1)
            ax.add_patch(Circle((h,k), .52, color='#d7edfa'))
            label(ax,h,k,'H δ+')
        ax.add_patch(Circle((x,y), .75, color='#fbe0d9'))
        label(ax,x,y,'O δ−',RED)
    ax.plot([5.1,7.2],[2.5,2.5],'--',color=BLUE,lw=2)
    label(ax,6.1,1.3,'Hydrogen bond',BLUE)
    arrow(ax,(6.1,1.65),(6.1,2.4),BLUE)
    return fig


def cell():
    fig, ax = canvas()
    ax.add_patch(Ellipse((4.3,2.5),7.4,4.6,fc='#e1f6f3',ec=BLUE,lw=2))
    ax.add_patch(Circle((3,2.5),1.25,fc='#d8d6f8',ec=INK))
    label(ax,3,2.5,'Nucleus')
    ax.add_patch(Ellipse((5.6,1.6),2.1,1,fc='#ffe7be',ec=RED))
    ax.plot([4.85,5.1,5.35,5.6,5.85,6.1,6.35],[1.6,1.85,1.35,1.85,1.35,1.85,1.6],color=RED)
    ax.scatter([5,5.4,5.7,6,6.2],[3,3.4,3.1,3.5,3],color=INK,s=15)
    for y, point, text in [(4.5,(6.4,4.4),'Membrane'),(3.2,(6.3,3.1),'Ribosomes'),(1.5,(6.7,1.6),'Mitochondrion')]:
        label(ax,10.2,y,text)
        arrow(ax,(8.6,y),point)
    return fig


def membrane():
    fig, ax = canvas()
    for i in range(13):
        x = .6+i*.54
        for direction in [-1,1]:
            y = 2.5+direction
            ax.add_patch(Circle((x,y),.22,color=BLUE))
            for dx in [-.09,.09]:
                ax.plot([x+dx,x+dx],[y-direction*.24,2.5+direction*.08],lw=2,color=GOLD)
    label(ax,4,4.5,'Water outside')
    label(ax,4,.5,'Water inside')
    label(ax,10,3.6,'Polar heads',BLUE)
    label(ax,10,2.2,'Nonpolar tails')
    arrow(ax,(8.6,3.6),(7.35,3.5))
    arrow(ax,(8.6,2.2),(7.3,2.2))
    return fig


def dna():
    fig, ax = canvas()
    for x in (4,8):
        ax.plot([x,x],[.4,4.6],lw=5,color=BLUE)
    for y, pair in enumerate(['AT','GC','TA','CG'],1):
        ax.plot([4,8],[y,y],ls=':',lw=2,color=INK,zorder=-1)
        for x, base in zip([4.8,7.2],pair):
            ax.add_patch(Circle((x,y),.39,color='#ffe4b9' if base in 'AT' else '#dcdafc'))
            label(ax,x,y,base)
    label(ax,1.7,2.5,'Backbone',BLUE)
    arrow(ax,(2.9,2.5),(3.9,2.5))
    label(ax,10.1,3.5,'Base pair')
    arrow(ax,(9,3.4),(7.3,3))
    return fig


def circulation():
    fig, ax = canvas()
    for x,y,text in [(6,4.25,'Lungs'),(6,.75,'Body'),(2,2.5,'Right heart'),(10,2.5,'Left heart')]:
        ax.add_patch(FancyBboxPatch((x-1.42,y-.44),2.84,.88,boxstyle='round,pad=.12',fc='#edf4f7',ec=INK))
        label(ax,x,y,text)
    arrow(ax,(2.5,3.1),(4.4,4.25),BLUE)
    arrow(ax,(7.6,4.25),(9.5,3.1),RED)
    arrow(ax,(9.5,1.9),(7.6,.75),RED)
    arrow(ax,(4.4,.75),(2.5,1.9),BLUE)
    label(ax,6,2.85,'Lower oxygen',BLUE)
    label(ax,6,2.15,'Higher oxygen',RED)
    return fig


FIGURES = {
    3: (water, 'Solid lines join atoms within water. The dotted attraction links two molecules.'),
    8: (cell, 'A simplified animal cell. Locate the boundary and the sites of protein production.'),
    9: (membrane, 'A slice through a lipid bilayer. The tails of both layers face the interior of the membrane.'),
    13: (dna, 'A short DNA segment drawn as an untwisted ladder. Each rung represents a base pair.'),
    23: (circulation, 'Trace one complete circuit from the right heart. Colours show relative oxygen content.'),
}
