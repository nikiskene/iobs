import {useEffect} from 'react';
import InstitutePublicFrame from '../../components/institute/InstitutePublicFrame';
export default function YourBeautifulSuccessPage(){
 useEffect(()=>{document.title='YOUR Beautiful Success · IOBS';},[]);
 return <InstitutePublicFrame><main className="your-success"><p className="your-success-responsibility">Your Beautiful Success Guide uses AI to help you question and develop your thinking. You decide what you stand for and how you act. Your conversations remain private; guide access requires sign-in and administrator approval.</p></main></InstitutePublicFrame>;
}
