// Seven vertical degrees of freedom about static equilibrium, SI internally.
// x forward, y left, z upward. Pitch positive nose-up, roll positive left-up.
#define G 9.80665
#define DT .001
#define COUNT 1001
#define WIDTH 48
static double p[40], output[COUNT][WIDTH];
double *parameters(void){return p;}
double *samples(void){return &output[0][0];}
static double limit(double x,double a,double b){return x<a?a:x>b?b:x;}
static double absd(double x){return x<0?-x:x;}
static double smooth(double x){x=limit(x,0,1);return x*x*(3-2*x);}
static double wave(double u){return smooth(2*u)*smooth(2-2*u);}
static double road(double s,int right){
 int mode=p[26];double h=p[28]*.001,L=p[29];
 double u=(s-p[27]/3.6*1.5)/L;
 if(mode==0||mode==6)return h*wave(u);
 if(mode==1)return right?0:-h*wave(u);
 if(mode==2)return right?0:h*wave(u);
 if(mode==7&&u>=0&&u<8)return h*wave(u-(int)u);
 return 0;
}
static double m,ms,xx[4],yy[4],fz0[4],mu[4],speed,position,ax,ay;
static void forces(double *q,double *d,double *out){
 double vertical=0,pitch=m*ax*p[2]*.001,roll=m*ay*p[2]*.001;
 double tr[4],dv[4];
 for(int j=0;j<7;j++)d[j]=q[j+7];
 for(int i=0;i<4;i++){
  tr[i]=q[3+i]-q[0]-xx[i]*q[1]-yy[i]*q[2];
  dv[i]=q[10+i]-q[7]-xx[i]*q[8]-yy[i]*q[9];
 }
 for(int i=0;i<4;i++){
  int a=i/2;
  double *b=p+6+10*a;
  double z=tr[i],v=dv[i],ratio=b[1];
  double spring=1000*b[0]*ratio*ratio*z;
  double shaft=absd(v)*ratio,knee=p[32],damper=(v>=0?b[2]:b[3])*ratio*(v<0?-1:1)*
   (shaft<knee?shaft:knee+(shaft-knee)*p[33]);
  double arb=1000*b[6]*(z-tr[i^1]);
  double bump=z-b[7]*.001,droop=-z-b[8]*.001;
  double stop=b[9]*1000*((bump>0?bump*bump:0)-(droop>0?droop*droop:0))/.02;
  double F=spring+damper+arb+stop;
  double r=road(position-a*p[3],i%2);
  double load=fz0[i]+1000*b[4]*(r-q[3+i]);
  if(load<0)load=0;
  vertical+=F;pitch+=F*xx[i];roll+=F*yy[i];
  d[10+i]=(load-fz0[i]-F)/mu[i];
  if(out){
   double *o=out+8+i*10;
   o[0]=1000*z;o[1]=load;o[2]=spring;o[3]=damper;o[4]=arb;o[5]=stop;
   o[6]=1000*q[3+i];o[7]=1000*r;o[8]=v*1000;o[9]=F+fz0[i]-mu[i]*G;
  }
 }
 d[7]=vertical/ms;d[8]=pitch/p[34];d[9]=roll/p[35];
 if(out){
  out[0]=1000*q[0];out[1]=q[1]*57.295779513;out[2]=q[2]*57.295779513;
  out[3]=d[7]/G;out[4]=speed*3.6;out[5]=ax/G;out[6]=ay/G;out[7]=position;
 }
}
void run(void){
 m=p[0];ms=m-2*(p[11]+p[21]);
 double front=(m*p[1]/100-2*p[11])/ms;
 for(int i=0;i<4;i++){
  int a=i/2;
  mu[i]=p[11+10*a];xx[i]=(1-front-a)*p[3];yy[i]=(i%2?-.5:.5)*p[4+a];
  fz0[i]=m*G*.5*(a?1-p[1]/100:p[1]/100);
 }
 double q[14]={0},tmp[14],k1[14],k2[14],k3[14],k4[14];
 speed=p[27]/3.6;position=0;
 for(int step=0;step<=8000;step++){
  int mode=p[26];double t=step*DT;
  double input=smooth((t-.75)/p[31])*smooth((3.75-t)/p[31])*p[30]*G;
  ax=mode==4?input:mode==3||mode==6?-input:0;
  if(ax<-speed/DT)ax=-speed/DT;
  ay=mode==5?input:0;
  forces(q,k1,step%8?0:output[step/8]);
  if(step==8000)break;
  double x=position;
  position=x+speed*DT*.5+ax*DT*DT*.125;
  for(int j=0;j<14;j++)tmp[j]=q[j]+DT*.5*k1[j];
  forces(tmp,k2,0);
  for(int j=0;j<14;j++)tmp[j]=q[j]+DT*.5*k2[j];
  forces(tmp,k3,0);
  position=x+speed*DT+ax*DT*DT*.5;
  for(int j=0;j<14;j++)tmp[j]=q[j]+DT*k3[j];
  forces(tmp,k4,0);
  for(int j=0;j<14;j++)q[j]+=DT/6*(k1[j]+2*k2[j]+2*k3[j]+k4[j]);
  speed+=ax*DT;
  if(speed<0)speed=0;
 }
}
