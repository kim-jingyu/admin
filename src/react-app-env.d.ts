declare module '*.png';
declare module '*.gif';
declare module "*.scss" {
    const classes: { [className: string]: string };
    export = classes;
}