import { cn } from "../../lib/utils";

type StartProps = {
    width?: string;
    height?: string;
    className?: string;
    color: string;
}
export const Star = ({className, color}: StartProps) => {
    return(

        
        <svg viewBox="0 0 24 24" fill="none" className={cn(className, "w-16 h-16")} xmlns="http://www.w3.org/2000/svg" stroke=""><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> 
        <path d="M12 3C12 7.97056 16.0294 12 21 12C16.0294 12 12 16.0294 12 21C12 16.0294 7.97056 12 3 12C7.97056 12 12 7.97056 12 3Z" fill={"#60a5fa"} className={"animate-blur"}  strokeLinecap="round" strokeLinejoin="round"></path> </g></svg>
    )
}