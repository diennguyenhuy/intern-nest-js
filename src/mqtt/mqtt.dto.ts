import { IsBoolean, IsIn, IsInt, Min } from "class-validator";

export class LedCommandDTO {
    @IsInt()
    @Min(1)
    deviceId: number;

    @IsIn(['red', 'yellow', 'green'])
    led: 'red' | 'yellow' | 'green';

    @IsBoolean()
    state: boolean;
}